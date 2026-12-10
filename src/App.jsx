import { useEffect, useRef } from "react";
import { createEngine } from "./engine/index.js";
import SiteHeader from "./components/SiteHeader.jsx";
import Thread from "./components/Thread.jsx";
import PrivacyNotice from "./components/PrivacyNotice.jsx";
import Karm from "./karm/Karm.jsx";
import Home from "./views/Home.jsx";
import Practice from "./views/Practice.jsx";
import Stories from "./views/Stories.jsx";
import About from "./views/About.jsx";
import Chat from "./views/Chat.jsx";
import { interceptLinks, pageFor, usePath } from "./router.js";
import { TAGLINE } from "./site.js";

const VIEWS = { "/": Home, "/practice": Practice, "/stories": Stories, "/about": About, "/chat": Chat };

export default function App() {
  const page = pageFor(usePath());
  const privacy = useRef(null);

  useEffect(interceptLinks, []);
  useEffect(() => openPrivacyFromLinks(privacy.current), []);
  useEffect(() => {
    document.title = page.path === "/" ? `KARM Practice · ${TAGLINE}` : `${page.title || page.label} · KARM Practice`;
  }, [page]);

  // A new page starts afresh: keyed by its path, so KARM's line and engine begin again too.
  const View = VIEWS[page.path];
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <SiteHeader page={page} />
      {View ? <View key={page.path} /> : <KarmPage key={page.path} privacy={privacy} />}
      <PrivacyNotice ref={privacy} />
    </>
  );
}

/** KARM: the one page with the line drawn through it as the reader scrolls. */
function KarmPage({ privacy }) {
  const track = useRef(null);
  useEffect(() => createEngine(track.current, { privacy: privacy.current }), [privacy]);
  return (
    <main className="track" id="main" ref={track} tabIndex={-1}>
      <Thread />
      <Karm />
    </main>
  );
}

/** Privacy notice links open the notice on every page (on KARM the engine does this first). */
function openPrivacyFromLinks(dialog) {
  const onClick = (e) => {
    if (e.defaultPrevented || !(e.target instanceof Element) || !e.target.closest('a[href="#privacy"]')) return;
    e.preventDefault();
    if (!dialog.open) dialog.showModal();
  };
  document.addEventListener("click", onClick);
  return () => document.removeEventListener("click", onClick);
}
