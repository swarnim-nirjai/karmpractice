import { useSyncExternalStore } from "react";

/** The site's pages, in the order the navigation shows them. Only KARM has the line drawn through it. */
export const PAGES = [
  { path: "/", label: "Home" },
  { path: "/karm", label: "KARM", title: "The KARM journey" },
  { path: "/practice", label: "Practice" },
  { path: "/stories", label: "Stories" },
  { path: "/about", label: "About" },
  // Reached from "Contact us" at the right of the bar, so not listed in the pill.
  { path: "/chat", label: "Contact us", contact: true },
];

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
  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  if (pageFor(url.pathname) === pageFor(window.location.pathname)) {
    const target = url.hash && document.getElementById(url.hash.slice(1));
    if (target) {
      history.replaceState(null, "", url.pathname + url.hash);
      target.scrollIntoView({ behavior, block: "start" });
    } else window.scrollTo({ top: 0, behavior });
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
