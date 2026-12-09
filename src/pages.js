import { createContext, useContext, useSyncExternalStore } from "react";

/**
 * The site's pages, in the order the navigation shows them. Each lists the chapters
 * (sections in src/sections) it shows, read downwards with the line drawn through them.
 * KARM is the whole journey; the others show its parts until their own content arrives.
 */
export const PAGES = [
  { path: "/", label: "Home", chapters: ["home", "why"] },
  { path: "/karm", label: "KARM", title: "The KARM journey", chapters: ["home", "story", "why", "practice", "book", "about", "engage"] },
  { path: "/practice", label: "Practice", chapters: ["practice"] },
  { path: "/stories", label: "Stories", chapters: ["stories", "book"] },
  { path: "/about", label: "About", chapters: ["about"] },
  { path: "/chat", label: "Chat", chapters: ["engage"] },
];

/** Where a chapter has its own page, for links to it from a page that doesn't show it. */
const HOME_PAGE_OF = { home: "/", why: "/", story: "/stories", stories: "/stories", book: "/stories", practice: "/practice", about: "/about", engage: "/chat" };

/** Anchors inside a chapter, and the chapter they belong to. */
const CHAPTER_OF = { journey: "engage", talk: "engage", signup: "engage", conversation: "practice", "who-i-am": "about", "story-title": "story" };

/** The page for a path; trailing slashes are ignored, and an unknown path shows Home. */
export function pageFor(path) {
  const clean = path.replace(/\/+$/, "") || "/";
  return PAGES.find((p) => p.path === clean) || PAGES[0];
}

/* Moving between pages without reloading: the address changes and the new page is drawn. */

const listeners = new Set();
const notify = () => listeners.forEach((fn) => fn());
function subscribe(fn) {
  listeners.add(fn);
  window.addEventListener("popstate", fn);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("popstate", fn);
  };
}

/** The current path, kept up to date as the reader moves between pages. */
export const usePath = () => useSyncExternalStore(subscribe, () => window.location.pathname);

/** Goes to another page (and, with a #hash, to a place on it); on the same page, back to its top. */
export function navigate(href) {
  const url = new URL(href, window.location.href);
  if (pageFor(url.pathname) === pageFor(window.location.pathname) && !url.hash) {
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    return;
  }
  history.pushState(null, "", url.pathname + url.hash);
  window.scrollTo(0, 0);
  notify();
}

/** Links to the site's own pages travel without reloading; new tabs, downloads and the rest behave as usual. */
export function interceptLinks() {
  const onClick = (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = e.target instanceof Element ? e.target.closest("a[href^='/']") : null;
    if (!link || link.target || link.hasAttribute("download")) return;
    e.preventDefault();
    navigate(link.getAttribute("href"));
  };
  document.addEventListener("click", onClick);
  return () => document.removeEventListener("click", onClick);
}

/** The chapters shown on the page being read, so in-page links can tell where their target is. */
export const PageChapters = createContext(PAGES[1].chapters);

/**
 * An in-page link (#journey) as it should be on this page: kept as it is when its target is
 * here, otherwise pointing to the page that holds it (/chat#journey). Other links pass through.
 */
export function useHref(href) {
  const chapters = useContext(PageChapters);
  if (!href?.startsWith("#") || href === "#privacy") return href;
  const id = href.slice(1), chapter = CHAPTER_OF[id] || id;
  if (chapters.includes(chapter) || !HOME_PAGE_OF[chapter]) return href;
  return HOME_PAGE_OF[chapter] === "/" && chapter === "home" ? "/" : `${HOME_PAGE_OF[chapter]}${href}`;
}
