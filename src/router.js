import { useSyncExternalStore } from "react";

/** The site's pages, in the order the navigation shows them. Only KARM has the line drawn through it. */
export const PAGES = [
  { path: "/", label: "Home" },
  { path: "/karm", label: "KARM", title: "The Method Behind KARM Practice" },
  { path: "/practice", label: "Practice" },
  { path: "/stories", label: "Stories" },
  { path: "/about", label: "About" },
  // Reached from "Chat" at the right of the bar, so not listed in the pill.
  { path: "/chat", label: "Chat", contact: true },
];

/** The short legal pages, linked from every footer. */
export const LEGAL = [
  { path: "/privacy", label: "Privacy policy" },
  { path: "/terms", label: "Terms of use" },
];

/** Shown for an address the site doesn’t have. */
export const NOT_FOUND = { path: "", label: "Page not found" };

/** The page for a path; trailing slashes are ignored. */
export function pageFor(path) {
  const clean = path.replace(/\/+$/, "") || "/";
  return [...PAGES, ...LEGAL].find((p) => p.path === clean) || NOT_FOUND;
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
  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  if (url.pathname === window.location.pathname && url.search === window.location.search) {
    const target = url.hash && document.getElementById(url.hash.slice(1));
    if (target) {
      history.replaceState(null, "", url.pathname + url.search + url.hash);
      target.scrollIntoView({ behavior, block: "start" });
    } else window.scrollTo({ top: 0, behavior });
    return;
  }
  history.pushState(null, "", url.pathname + url.search + url.hash);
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
