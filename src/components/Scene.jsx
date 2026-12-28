import { useEffect, useRef, useState } from "react";
import { MEDIA, PHONE, SCENES } from "../scenes.js";
import "./Scene.css";

const src = (file) => `${MEDIA}${file}.webp`;

/** Wide screens that allow motion: where a scene splits into cut-out layers that drift apart. */
const LAYERED = "(min-width: 901px) and (prefers-reduced-motion: no-preference)";

/** Whether a media query matches, kept current as the window changes. */
function useMedia(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query), update = () => setMatches(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);
  return matches;
}

/**
 * The scene's picture: the phone composition on small screens, the wide one elsewhere. Given
 * `back`, wide screens with motion show only the scene's back layer here, with its cut-out
 * layers over it; everywhere else the whole scene shows as one picture.
 */
function Picture({ scene, alt, eager, className = "scene__base", depth = 0.35, hidden = false, back, file: other }) {
  const { file: own, size: [w, h], phone, alt: sceneAlt, hero } = SCENES[scene];
  const file = other ?? own;
  return (
    <picture className={className} data-depth={depth}>
      {back && <source media={LAYERED} srcSet={src(back)} width={w} height={h} />}
      {phone &&<source media={PHONE} srcSet={src(`${file}-mobile`)} width={phone[0]} height={phone[1]} />}
      <img
        src={src(file)}
        srcSet={hero && !other ? `${src(`${file}-1x`)} 1200w, ${src(file)} 2400w` : undefined}
        sizes={hero ? "100vw" : undefined}
        alt={hidden ? "" : alt ?? sceneAlt}
        aria-hidden={hidden ? "true" : undefined}
        width={w}
        height={h}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        decoding="async"
      />
    </picture>
  );
}

/**
 * One of the paper scenes, laid on the page like a sheet of card. On wide screens it drifts a
 * little with the page (at most 40px), and any cut-out layers drift further, so the paper seems
 * to stand in front of its background; on phones, and for readers who prefer less motion, it
 * stays still. `art` lets KARM's line draw a frame round it. `back` and `layers` split the scene
 * into its back layer and transparent cut-outs, each drifting by its own depth. `film` lays a
 * short film over the scene where it may play (see useFilm); the cut-outs are then left out.
 */
export default function Scene({ scene, alt, eager = false, className = "", art, back, layers = [], film, once = false, children }) {
  const { size: [w, h], phone: [pw, ph] = [w, h] } = SCENES[scene];
  const movie = useFilm(film, once);
  // The cut-outs exist only where they drift; phones and reduced motion get the whole scene in one picture and never fetch them.
  const layered = useMedia(LAYERED) && !movie.allowed;
  // A film that plays once shows its first frame until it starts, then ends on the scene's own still.
  const first = movie.allowed && once && movie.state !== "ended" && movie.state !== "failed" ? `${film}-start` : undefined;
  return (
    <figure
      ref={movie.box}
      className={`scene${film ? ` scene--film is-${movie.state}` : ""} ${className}`.trim()}
      style={{ "--ar": `${w} / ${h}`, "--ar-phone": `${pw} / ${ph}` }}
      data-parallax=""
      data-art={art}
    >
      <div className="scene__paper">
        <Picture scene={scene} alt={alt} eager={eager} back={layered ? back : undefined} file={first} />
        {layered && layers.map(({ file, depth, className: layerClass = "" }) => (
          <img key={file} className={`scene__layer ${layerClass}`.trim()} src={src(file)} alt="" aria-hidden="true" data-depth={depth} width={w} height={h} loading={eager ? "eager" : "lazy"} decoding="async" />
        ))}
        {movie.element}
      </div>
      {movie.button}
      {children}
    </figure>
  );
}

/**
 * Two scenes in the same frame, the second fading in over the first once the middle of the
 * painting has risen past the middle of the screen: the locked door, then the open one.
 */
export function SceneTurn({ first, second, className = "", art }) {
  const [turned, setTurned] = useState(false), middle = useRef(null);
  useEffect(() => {
    // A mark at the painting's middle, watched against the upper half of the screen: open once it is in it or above it.
    const io = new IntersectionObserver((seen) => setTurned(seen.at(-1).isIntersecting || seen.at(-1).boundingClientRect.top < 0), { rootMargin: "0px 0px -50% 0px" });
    io.observe(middle.current);
    return () => io.disconnect();
  }, []);
  const { size: [w, h], phone: [pw, ph] = [w, h] } = SCENES[first];
  return (
    <figure
      className={`scene scene--turn ${turned ? "is-turned" : ""} ${className}`.trim()}
      style={{ "--ar": `${w} / ${h}`, "--ar-phone": `${pw} / ${ph}` }}
      data-parallax=""
      data-art={art}
    >
      <div className="scene__paper">
        <Picture scene={first} hidden={turned} />
        <Picture scene={second} className="scene__base scene__next" hidden={!turned} />
        <span ref={middle} className="scene__middle" />
      </div>
    </figure>
  );
}

/** Screens where a film may play: not phones, whose taller still is composed for them, and not for reduced motion. */
const FILM = "(min-width: 701px) and (prefers-reduced-motion: no-preference)";

/** Whether the connection is good enough for a film: not a data saver, nor a 2G or 3G link. */
function fastEnough() {
  const net = navigator.connection;
  return !(net && (net.saveData || /(^|-)2g|3g/.test(net.effectiveType || "")));
}

/**
 * A short, silent film over a scene (the asset sheet's V01 and V02). It loads only where it may
 * play and only once on screen, plays while on screen, and fades in over the still once it runs,
 * so the still stays for reduced motion, phones, slow connections and browsers that can't play it.
 * A loop has a button to pause it; a film that plays `once` stops on its last frame, the scene's
 * still, and shows its first frame until it starts.
 */
function useFilm(film, once) {
  const box = useRef(null), video = useRef(null);
  const allowed = useMedia(FILM) && !!film && fastEnough();
  const [state, setState] = useState("still"); // still, playing, paused (by the reader), ended, or failed (it can't play here)
  const paused = useRef(false);

  useEffect(() => {
    const v = video.current;
    if (!allowed || !v) return undefined;
    let loaded = false, onScreen = false;
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (e.isIntersecting) {
        if (!loaded) {
          loaded = true;
          v.preload = "auto";
          v.load();
        }
        if (!paused.current) v.play().catch(() => {});
      } else v.pause();
    }, { threshold: 0.2 });
    io.observe(box.current);
    const onPlaying = () => setState("playing");
    // A watch on the film's clock, for engines that run a film without reporting it (WebKit on Windows does):
    // a moving clock means it plays, and a clock stalled at the end means a loop must start again or a film has ended.
    // A clock that runs with no picture means the engine claimed the WebM but can't decode it: it gets the MP4,
    // and if that shows nothing either, the still stays.
    let last = -1, triedMp4 = false;
    const watch = setInterval(() => {
      if (v.paused) {
        // WebKit on Windows pauses a loop where it should start it again; neither the reader nor scrolling paused it.
        if (v.loop && onScreen && !paused.current && v.readyState >= 2) v.play().catch(() => {});
        return;
      }
      if (v.readyState < 2) {
        if (v.currentTime < 1.5) return;
        if (!triedMp4 && /\.webm$/.test(v.currentSrc)) {
          triedMp4 = true;
          v.src = `${MEDIA}${film}.mp4`;
          v.play().catch(() => {});
        } else onFailed();
        return;
      }
      if (!v.duration) return;
      const stalled = v.currentTime === last && v.currentTime >= v.duration - 0.25;
      last = v.currentTime;
      if (!stalled) {
        if (v.currentTime > 0) setState((was) => (was === "still" ? "playing" : was));
      } else if (v.loop) {
        v.currentTime = 0;
        v.play().catch(() => {});
      } else onEnded();
    }, 500);
    const stop = (end) => () => {
      io.disconnect();
      clearInterval(watch);
      setState(end);
    };
    const onEnded = stop("ended"), onFailed = stop("failed");
    // When no source will play, the last one reports the error; the MP4 given directly reports on the video.
    const lastSource = v.querySelector("source:last-of-type");
    v.addEventListener("playing", onPlaying);
    v.addEventListener("ended", onEnded);
    v.addEventListener("error", onFailed);
    lastSource.addEventListener("error", onFailed);
    return () => {
      io.disconnect();
      clearInterval(watch);
      v.removeEventListener("playing", onPlaying);
      v.removeEventListener("ended", onEnded);
      v.removeEventListener("error", onFailed);
      lastSource.removeEventListener("error", onFailed);
      v.pause();
    };
  }, [allowed]);

  // The button does what it says: "Play" when the reader paused the film, "Pause" otherwise.
  const toggle = () => {
    const v = video.current;
    if (state === "paused") {
      paused.current = false;
      v.play().catch(() => {});
      setState("playing");
    } else {
      paused.current = true;
      v.pause();
      setState("paused");
    }
  };

  const element = allowed && (
    <video ref={video} className="scene__film" data-depth={0.35} muted loop={!once} playsInline preload="none" aria-hidden="true" tabIndex={-1}>
      <source src={`${MEDIA}${film}.webm`} type='video/webm; codecs="vp9"' />
      <source src={`${MEDIA}${film}.mp4`} type="video/mp4" />
    </video>
  );
  const button = allowed && !once && (state === "playing" || state === "paused") && (
    <button type="button" className="scene__play" onClick={toggle} aria-label={state === "paused" ? "Play the film" : "Pause the film"}>
      {state === "paused"
        ? <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.5v9l7.5-4.5z" /></svg>
        : <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.5v9M11 3.5v9" /></svg>}
    </button>
  );
  return { box, allowed, state, element, button };
}

/**
 * Moves the scenes inside `root` with the page: each picture and layer by its data-depth,
 * at most 40px from its place. Wide screens only, and never for reduced motion.
 */
export function driftScenes(root) {
  const wide = window.matchMedia("(min-width: 901px) and (prefers-reduced-motion: no-preference)");
  let frame = 0;
  const move = () => {
    frame = 0;
    const vh = window.innerHeight;
    for (const scene of root.querySelectorAll("[data-parallax]")) {
      const r = scene.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) continue;
      // -1 as the scene enters at the bottom, 0 at the middle of the screen, 1 as it leaves at the top.
      const p = Math.max(-1, Math.min(1, (vh / 2 - (r.top + r.height / 2)) / ((vh + r.height) / 2)));
      for (const layer of scene.querySelectorAll("[data-depth]")) layer.style.translate = `0 ${(p * 40 * layer.dataset.depth).toFixed(1)}px`;
    }
  };
  const request = () => { if (!frame) frame = requestAnimationFrame(move); };
  const reset = () => { for (const layer of root.querySelectorAll("[data-parallax] [data-depth]")) layer.style.translate = ""; };
  const start = () => {
    if (wide.matches) {
      window.addEventListener("scroll", request, { passive: true });
      window.addEventListener("resize", request);
      request();
    } else {
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      reset();
    }
  };
  start();
  wide.addEventListener("change", start);
  return () => {
    cancelAnimationFrame(frame);
    wide.removeEventListener("change", start);
    window.removeEventListener("scroll", request);
    window.removeEventListener("resize", request);
  };
}
