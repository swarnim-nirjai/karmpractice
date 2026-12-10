import { useEffect, useRef } from "react";
import Button from "../components/Button.jsx";
import Icon from "../components/Icon.jsx";
import LineArt from "../components/LineArt.jsx";
import { revealOnView } from "../engine/reveal.js";
import { PAGES } from "../router.js";
import { BOOK_HREF, BOOKING_URL, EMAIL, LINKEDIN, MAILTO, TAGLINE } from "../site.js";
import "./views.css";
import "./pages.css";

/**
 * A plain page: no line drawn through it. Text fades in as it comes into view, a #place in the
 * address is scrolled to once the page is drawn, and the page ends with the site's footer.
 */
export function StaticPage({ children }) {
  const main = useRef(null);
  useEffect(() => {
    const stop = revealOnView(main.current);
    const id = window.location.hash.slice(1), target = id && id !== "privacy" && document.getElementById(id);
    if (target) requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
    return stop;
  }, []);
  return (
    <>
      <main className="page" id="main" ref={main} tabIndex={-1}>{children}</main>
      <SiteFooter />
    </>
  );
}

/** "Book a Conversation": the booking tool once there is one, until then the hello form on Chat. */
export function BookButton({ variant = "accent", children = "Book a Conversation" }) {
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
export function Hero({ eyebrow, title, sub, children, art, drawing }) {
  return (
    <section className="sec hero" aria-labelledby="page-title">
      <div className="sec__in hero__in">
        <div className="hero__text">
          {eyebrow && <p className="label">{eyebrow}</p>}
          <h1 className="display" id="page-title">{title}</h1>
          {sub && <p className="lead rv">{sub}</p>}
          {children}
        </div>
        <div className="hero__art" aria-hidden={drawing ? "true" : undefined}>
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

/** Numbered steps, each with an icon. */
export function Steps({ items }) {
  return (
    <ol className="steps">
      {items.map(({ icon, title, text }, i) => (
        <li key={title} className="step rv">
          <div className="step__top">
            <span className="step__n" aria-hidden="true">{i + 1}</span>
            {icon && <Icon name={icon} />}
          </div>
          <h3>{title}</h3>
          <p>{text}</p>
        </li>
      ))}
    </ol>
  );
}

/** The marigold band that ends a page. */
export function Closing({ title, text, children }) {
  return (
    <section className="sec sec--marigold closing" aria-labelledby="closing-title">
      <div className="sec__in closing__in">
        <h2 className="display" id="closing-title">{title}</h2>
        {text && <p className="lead">{text}</p>}
        <div className="actions">{children || <BookButton variant="dark" />}</div>
      </div>
    </section>
  );
}

/** A row of six plates: full, half or empty. */
export function Plates({ fills, startHere, label }) {
  return (
    <ul className="plates" aria-label={label}>
      {fills.map((fill, i) => (
        <li key={i} className={`plate plate--${fill} rv`}>
          {i === startHere && <span className="plate__note">Start here</span>}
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
          <li><Icon name="mail" /><a href={MAILTO}>{EMAIL}</a></li>
          <li><Icon name="linkedin" /><a href={LINKEDIN} target="_blank" rel="noopener">linkedin.com/in/meenakshi-b10</a></li>
        </ul>
        <p className="site-foot__legal">© 2026 Meenakshi Bharti · <a href="#privacy">Privacy notice</a></p>
      </div>
    </footer>
  );
}
