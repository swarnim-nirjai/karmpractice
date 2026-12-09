import { useEffect, useRef } from "react";
import { createEngine } from "./engine/index.js";
import SiteHeader from "./components/SiteHeader.jsx";
import Thread from "./components/Thread.jsx";
import PrivacyNotice from "./components/PrivacyNotice.jsx";
import Home, { Stories } from "./sections/Home.jsx";
import About from "./sections/About.jsx";
import Why from "./sections/Why.jsx";
import Practice from "./sections/Practice.jsx";
import Book from "./sections/Book.jsx";
import Engage from "./sections/Engage.jsx";
import { PageChapters, interceptLinks, pageFor, usePath } from "./pages.js";

const CHAPTERS = { home: Home, stories: Stories, why: Why, practice: Practice, book: Book, about: About, engage: Engage };
const SITE_TITLE = "KARM Practice · Knowledge and Research Mobilisation";

export default function App() {
  const page = pageFor(usePath());
  const privacy = useRef(null);

  useEffect(interceptLinks, []);
  useEffect(() => {
    document.title = page.path === "/" ? SITE_TITLE : `${page.title || page.label} · KARM Practice`;
  }, [page]);

  return (
    <PageChapters.Provider value={page.chapters}>
      <a className="skip" href="#main">Skip to content</a>
      <SiteHeader page={page} />
      {/* A new page gets a fresh line: keyed by its path, the track and its engine start again. */}
      <LinePage key={page.path} chapters={page.chapters} privacy={privacy} />
      <PrivacyNotice ref={privacy} />
    </PageChapters.Provider>
  );
}

/** A page of chapters, read downwards, with the one line drawn through them. */
function LinePage({ chapters, privacy }) {
  const track = useRef(null);
  useEffect(() => createEngine(track.current, { privacy: privacy.current }), [privacy]);
  return (
    <main className="track" id="main" ref={track} tabIndex={-1}>
      <Thread />
      {chapters.map((id) => {
        if (id === "story") return null; // the story is told inside the home chapter
        const Chapter = CHAPTERS[id];
        return <Chapter key={id} story={id === "home" && chapters.includes("story")} />;
      })}
    </main>
  );
}
