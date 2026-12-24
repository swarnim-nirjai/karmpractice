import { useEffect, useRef } from "react";
import Button from "../components/Button.jsx";
import Icon from "../components/Icon.jsx";
import LineArt from "../components/LineArt.jsx";
import Scene, { driftScenes } from "../components/Scene.jsx";
import { revealOnView } from "../engine/reveal.js";
import { LEGAL, PAGES } from "../router.js";
import { MEDIA, STORIES } from "../scenes.js";
import { BOOK_HREF, BOOKING_URL, COPYRIGHT, EMAIL, LINKEDIN, MAILTO, TAGLINE, TRADE_MARK } from "../site.js";
import "./views.css";
import "./pages.css";

/**
 * A plain page: no line drawn through it. Text fades in as it comes into view, a #place in the
 * address is scrolled to once the page is drawn, and the page ends with the site's footer.
 */
export function StaticPage({ children }) {
  const main = useRef(null);
  useEffect(() => {
    const stop = revealOnView(main.current), still = driftScenes(main.current);
    const id = window.location.hash.slice(1), target = id && document.getElementById(id);
    if (target) requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
    return () => {
      stop();
      still();
    };
  }, []);
  return (
    <>
      <main className="page" id="main" ref={main} tabIndex={-1}>{children}</main>
      <SiteFooter />
    </>
  );
}

/** A way to start a conversation: the booking tool once there is one, until then the Chat page. */
export function BookButton({ variant = "accent", children = "Let’s Have a Conversation" }) {
  const external = BOOKING_URL ? { target: "_blank", rel: "noopener" } : {};
  return <Button href={BOOK_HREF} variant={variant} arrow {...external}>{children}</Button>;
}

/** One band of a page. `tone`: paper (default), card, night or marigold. */
export function Section({ id, tone, className = "", label, title, intro, children, labelledBy }) {
  const headingId = labelledBy || (id ? `${id}-title` : undefined);
  return (
    <section id={id} className={["sec", tone && `sec--${tone}`, className].filter(Boolean).join(" ")} aria-labelledby={title ? headingId : undefined}>
      <div className="sec__in">
        {(label || title || intro) && (
          <header className="sec__head">
            {label && <p className="label">{label}</p>}
            {title && <h2 className="display" id={headingId}>{title}</h2>}
            {intro && <p className="lead rv">{intro}</p>}
          </header>
        )}
        {children}
      </div>
    </section>
  );
}

/** The opening of a page: its headline beside a picture. */
export function Hero({ eyebrow, title, sub, children, art, drawing, artClass = "" }) {
  return (
    <section className="sec hero" aria-labelledby="page-title">
      <div className="sec__in hero__in">
        <div className="hero__text">
          {eyebrow && <p className="label">{eyebrow}</p>}
          <h1 className="display" id="page-title">{title}</h1>
          {sub && <p className="lead rv">{sub}</p>}
          {children}
        </div>
        <div className={`hero__art ${artClass}`.trim()} aria-hidden={drawing ? "true" : undefined}>
          {drawing ? <LineArt name={drawing} /> : art}
        </div>
      </div>
    </section>
  );
}

/** Cards with an icon, a name, a line of text and, optionally, a caption in the kitchen's words. */
export function Cards({ items, className = "" }) {
  return (
    <ul className={`cards ${className}`.trim()}>
      {items.map(({ icon, title, text, caption }) => (
        <li key={title} className="card rv">
          {icon && <Icon name={icon} />}
          <h3>{title}</h3>
          {text && <p>{text}</p>}
          {caption && <p className="card__caption">{caption}</p>}
        </li>
      ))}
    </ul>
  );
}

/**
 * The marigold band that ends a page: its question, a line or two, a way to get in touch, and,
 * given `scene`, a paper scene beside them. `foot` is a closing line in italics.
 */
export function Closing({ title, text, children, scene, foot }) {
  return (
    <section className={`sec sec--marigold closing${scene ? " closing--scene" : ""}`} aria-labelledby="closing-title">
      <div className="sec__in closing__in">
        {scene && <Scene scene={scene} className="closing__scene" />}
        <div className="closing__text">
          <h2 className="display" id="closing-title">{title}</h2>
          {[].concat(text || []).map((line, i) => <p key={i} className={i ? "body" : "lead"}>{line}</p>)}
          <div className="actions">{children || <BookButton variant="dark" />}</div>
          {foot && <p className="closing__foot">{foot}</p>}
        </div>
      </div>
    </section>
  );
}

/** The email address as a link, free to wrap after its @ rather than partway through a word. */
export function EmailLink() {
  const [user, domain] = EMAIL.split("@");
  return <a href={MAILTO}>{user}@<wbr />{domain}</a>;
}

/** The three stories as small pictures, each leading to its place on the Stories page. */
export function StoryThumbs({ className = "" }) {
  return (
    <ul className={`thumbs ${className}`.trim()}>
      {STORIES.map(({ id, stage, thumb, thumbAlt }) => (
        <li key={id} className="rv">
          <a className="thumb" href={`/stories#${id}`}>
            <img src={`${MEDIA}${thumb}.webp`} alt={thumbAlt} width="800" height="600" loading="lazy" decoding="async" />
            <span>{stage}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function SiteFooter() {
  return (
    <footer className="site-foot">
      <div className="site-foot__in">
        <div className="site-foot__brand">
          <LineArt name="logo" className="site-foot__mark" />
          <div>
            <p className="site-foot__name">KARM Practice</p>
            <p className="site-foot__tag">{TAGLINE}</p>
          </div>
        </div>
        <nav aria-label="Footer">
          <ul className="site-foot__links">
            {PAGES.map(({ path, label }) => <li key={path}><a href={path}>{label}</a></li>)}
          </ul>
        </nav>
        <ul className="site-foot__contact">
          <li><Icon name="mail" /><EmailLink /></li>
          <li><Icon name="linkedin" /><a href={LINKEDIN} target="_blank" rel="noopener">linkedin.com/in/<wbr />meenakshi-b10</a></li>
        </ul>
        <div className="site-foot__legal">
          <p>{COPYRIGHT} {TRADE_MARK}</p>
          <ul>{LEGAL.map(({ path, label }) => <li key={path}><a href={path}>{label}</a></li>)}</ul>
        </div>
      </div>
    </footer>
  );
}
