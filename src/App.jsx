import { useEffect, useRef } from "react";
import { createEngine } from "./engine/index.js";
import SiteHeader from "./components/SiteHeader.jsx";
import { driftScenes } from "./components/Scene.jsx";
import Thread from "./components/Thread.jsx";
import Karm from "./karm/Karm.jsx";
import Home from "./views/Home.jsx";
import Practice from "./views/Practice.jsx";
import Stories from "./views/Stories.jsx";
import About from "./views/About.jsx";
import Chat from "./views/Chat.jsx";
import { Privacy, Terms } from "./views/Legal.jsx";
import NotFound from "./views/NotFound.jsx";
import { interceptLinks, navigate, pageFor, usePath } from "./router.js";
import { TAGLINE } from "./site.js";

const VIEWS = { "/": Home, "/practice": Practice, "/stories": Stories, "/about": About, "/chat": Chat, "/privacy": Privacy, "/terms": Terms };

export default function App() {
  const page = pageFor(usePath());

  useEffect(interceptLinks, []);
  useEffect(oldPrivacyLinks, []);
  useEffect(() => {
    document.title = page.path === "/" ? `KARM Practice · ${TAGLINE}` : `${page.title || page.label} · KARM Practice`;
  }, [page]);

  // A new page starts afresh: keyed by its path, so KARM's line and engine begin again too.
  const View = page.path === "/karm" ? KarmPage : VIEWS[page.path] || NotFound;
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <SiteHeader page={page} />
      <View key={page.path} />
    </>
  );
}

/** KARM: the one page with the line drawn through it as the reader scrolls. */
function KarmPage() {
  const track = useRef(null);
  useEffect(() => {
    const stopEngine = createEngine(track.current), still = driftScenes(track.current);
    return () => {
      stopEngine();
      still();
    };
  }, []);
  return (
    <main className="track" id="main" ref={track} tabIndex={-1}>
      <Thread />
      <Karm />
    </main>
  );
}

/** The privacy notice used to open over the page at #privacy; it is a page of its own now. */
function oldPrivacyLinks() {
  if (window.location.hash === "#privacy") navigate("/privacy");
}
