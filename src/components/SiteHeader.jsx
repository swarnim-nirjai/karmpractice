import { useEffect, useRef, useState } from "react";
import { PAGES } from "../router.js";
import { TAGLINE } from "../site.js";
import LineArt from "./LineArt.jsx";
import "./SiteHeader.css";

/**
 * The logo at the left, the pages in a glass pill at the centre, and a way to get in touch at
 * the right. On phones the pill names the page being read (or just says Menu, off the six pages)
 * and opens the list of pages, with Chat at its end.
 */
export default function SiteHeader({ page }) {
  const [scrolled, setScrolled] = useState(false);
  const [night, setNight] = useState(false);
  const head = useRef(null), menu = useRef(null);

  // Frosted once the page moves beneath it, and dark over the night page.
  useEffect(() => {
    const onScroll = () => {
      const edge = head.current.offsetHeight * 0.6;
      setScrolled(window.scrollY > 6);
      setNight([...document.querySelectorAll(".chapter--night")].some((ch) => {
        const r = ch.getBoundingClientRect();
        return r.top <= edge && r.bottom >= edge;
      }));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [page]);

  const links = (onPick, pages = PAGES.filter((p) => !p.contact)) => pages.map(({ path, label }) => (
    <li key={path}>
      <a href={path} aria-current={path === page.path ? "page" : undefined} onClick={onPick}>{label}</a>
    </li>
  ));

  return (
    <header className={["site-head", scrolled && "is-scrolled", night && "is-night"].filter(Boolean).join(" ")} ref={head}>
      <a className="brand" href="/" aria-label="KARM Practice, home">
        <LineArt name="logo" className="brand__mark" />
        <span className="brand__words">
          <span className="brand__name">KARM Practice</span>
          <span className="brand__tag">{TAGLINE}</span>
        </span>
      </a>

      <nav className="nav" aria-label="Main">
        <ul className="glass">{links()}</ul>
      </nav>

      <a className="head__contact" href="/chat" aria-current={page.path === "/chat" ? "page" : undefined}>Chat</a>

      {/* Phones: one glass pill naming the page; it opens the list of pages below it. */}
      <button type="button" className="nav-toggle glass" popoverTarget="site-menu" aria-label={`Pages. You are on ${page.label}. Open the list`}>
        <span>{PAGES.includes(page) ? page.label : "Menu"}</span>
        <svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" /></svg>
      </button>
      <nav className="nav-menu glass" id="site-menu" popover="auto" ref={menu} aria-label="Pages">
        <ul>{links(() => menu.current?.hidePopover(), PAGES)}</ul>
      </nav>
    </header>
  );
}
