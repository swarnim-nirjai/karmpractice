import "./Icon.css";

/**
 * Small line icons in the site's hand: thin midnight strokes with round ends, and now and then
 * a marigold touch (`acc`). Drawn on a 48 × 48 grid.
 */
const ICONS = {
  invitation: (
    <>
      <rect x="6" y="12" width="36" height="25" rx="3" />
      <path d="M6.5 14.5 24 27.5l17.5-13" />
      <circle className="acc" cx="24" cy="27.5" r="3.4" />
    </>
  ),
  clock: (
    <>
      <circle cx="24" cy="25" r="15.5" />
      <path d="M24 15v10l6.5 4.5M19 5h10M24 5v4.5" />
      <circle className="acc" cx="24" cy="25" r="2.2" />
    </>
  ),
  chair: (
    <>
      <path d="M15 6c3-1 6-1 8 .5V25M15 6v36M15 25h18.5M33.5 25v17M15 33h18.5" />
      <path className="faint" d="M6 42h36" />
    </>
  ),
  pin: (
    <>
      <path d="M24 42S10.5 29 10.5 19.5a13.5 13.5 0 0 1 27 0C37.5 29 24 42 24 42Z" />
      <circle className="acc" cx="24" cy="19.5" r="5" />
    </>
  ),
  magnifier: (
    <>
      <circle cx="20.5" cy="20.5" r="12.5" />
      <path d="M29.5 29.5 41 41" />
      <path className="faint" d="M14 18a7 7 0 0 1 6-5" />
    </>
  ),
  signpost: (
    <>
      <path d="M24 5v38M16 43h16" />
      <path d="M24 9h13l4.5 4.5L37 18H24" />
      <path className="acc-line" d="M24 22H11l-4.5 4.5L11 31h13" />
    </>
  ),
  university: (
    <>
      <path d="M5 17 24 7l19 10H5ZM11 20v15M19 20v15M29 20v15M37 20v15M5 39h38" />
      <circle className="acc" cx="24" cy="13.5" r="2" />
    </>
  ),
  coin: (
    <>
      <ellipse cx="24" cy="33" rx="14" ry="5" />
      <path d="M10 33v-6c0 2.8 6.3 5 14 5s14-2.2 14-5v6" />
      <ellipse cx="24" cy="21" rx="14" ry="5" />
      <path d="M10 21v6M38 21v6" />
      <ellipse className="acc" cx="24" cy="13" rx="7" ry="2.6" />
    </>
  ),
  townhall: (
    <>
      <path d="M13 22a11 11 0 0 1 22 0M9 22h30v18H9zM21 40v-8h6v8M15 27v8M33 27v8M5 40h38M24 11V4l6 2-6 2" />
      <circle className="acc" cx="24" cy="17" r="1.8" />
    </>
  ),
  speech: (
    <>
      <path d="M9 9h30a4 4 0 0 1 4 4v15a4 4 0 0 1-4 4H21l-8.5 8v-8H9a4 4 0 0 1-4-4V13a4 4 0 0 1 4-4Z" />
      <circle className="acc" cx="16" cy="20.5" r="1.9" />
      <circle className="acc" cx="24" cy="20.5" r="1.9" />
      <circle className="acc" cx="32" cy="20.5" r="1.9" />
    </>
  ),
  seedling: (
    <>
      <path d="M24 42V21M24 28c-7.5 0-12-5-12-12 7.5 0 12 5 12 12ZM24 23c0-7.5 5-12 13-12 0 7.5-5.5 12-13 12ZM13 42h22" />
    </>
  ),
  spoon: (
    <>
      <ellipse cx="17" cy="15" rx="6.5" ry="9" transform="rotate(-38 17 15)" />
      <path d="M21.5 21.5 39 40" />
      <path className="faint" d="M14 12.5a4 4 0 0 1 3-3" />
    </>
  ),
  bowl: (
    <>
      <path d="M7 22h34c0 9.5-7.6 16-17 16S7 31.5 7 22ZM17 42h14" />
      <path className="acc-line" d="M18 16c-2-3 2-4 0-8M25 16c-2-3 2-4 0-8M32 16c-2-3 2-4 0-8" />
    </>
  ),
  pot: (
    <>
      <path d="M9 19h30v15a6 6 0 0 1-6 6H15a6 6 0 0 1-6-6V19ZM5 22h4M39 22h4M12 19c0-3.5 5.4-6 12-6s12 2.5 12 6M24 13v-3" />
      <path className="acc-line" d="M16 27h16" />
    </>
  ),
  table: (
    <>
      <path d="M4 22h40M9 22v19M39 22v19M9 31h30" />
      <ellipse cx="17" cy="19" rx="6" ry="2" />
      <ellipse cx="31" cy="19" rx="6" ry="2" />
      <path className="acc-line" d="M24 6v8M20 10h8" />
    </>
  ),
  handshake: (
    <>
      <path d="M3 18h7l8-4 6 2.5M45 18h-7l-8-4-9.5 4.5a2.6 2.6 0 0 0 2.5 4.5l5-2 10 9M10 18v13l3 2M38 18v13" />
      <path d="M13 33l3.5 3a2.2 2.2 0 0 0 3-3.3M19.5 35.5l2.5 2a2.2 2.2 0 0 0 3-3.2M24.5 37l1.8 1.4a2.2 2.2 0 0 0 3-3.2l-2.3-1.9M29 36.5a2.2 2.2 0 0 0 3-3.2" />
      <circle className="acc" cx="24" cy="9" r="1.8" />
    </>
  ),
  question: (
    <>
      <circle cx="24" cy="24" r="18" />
      <path d="M18.5 18.5c0-3.6 2.6-5.8 5.7-5.8 3.3 0 5.6 2.2 5.6 5 0 4.4-5.8 4.6-5.8 9.3" />
      <circle className="acc" cx="24" cy="33.5" r="2.1" />
    </>
  ),
  plate: (
    <>
      <circle cx="24" cy="24" r="17" />
      <circle className="faint" cx="24" cy="24" r="11" />
    </>
  ),
  person: (
    <>
      <circle cx="24" cy="15" r="7" />
      <path d="M10 42c0-9 6.3-15 14-15s14 6 14 15" />
    </>
  ),
  loop: (
    <>
      <path d="M24 24c-4.5-6-8-9-12-9a9 9 0 0 0 0 18c4 0 7.5-3 12-9s8-9 12-9a9 9 0 0 1 0 18c-4 0-7.5-3-12-9Z" />
      <circle className="acc" cx="36" cy="15" r="2.4" />
    </>
  ),
  book: (
    <>
      <path d="M6 11c6-2 12-1.5 18 2.5 6-4 12-4.5 18-2.5v27c-6-2-12-1.5-18 2.5-6-4-12-4.5-18-2.5V11ZM24 13.5V41" />
      <path className="acc-line" d="M11 18c3.5-.6 6.5 0 9 1.3M11 24c3.5-.6 6.5 0 9 1.3" />
    </>
  ),
  menu: (
    <>
      <path d="M12 5h24v38H12V5ZM18 13h12" />
      <path className="faint" d="M17 21h14M17 27h14M17 33h8" />
      <circle className="acc" cx="30" cy="33" r="2.3" />
    </>
  ),
  door: (
    <>
      <path d="M12 42V7h24v35M6 42h36" />
      <rect className="acc-line" x="19.5" y="22" width="9" height="7" rx="1.5" />
      <path d="M21 22v-2.5a3 3 0 0 1 6 0V22" />
    </>
  ),
  report: (
    <>
      <path d="M11 5h19l8 8v30H11V5ZM30 5v8h8" />
      <path className="faint" d="M16 22h16M16 28h16M16 34h10" />
      <rect className="acc" x="16" y="12" width="8" height="5" rx="1" />
    </>
  ),
  cup: (
    <>
      <path d="M9 19h25v9c0 6.6-5.4 12-12.5 12S9 34.6 9 28v-9ZM34 22.5c5 0 5 8.5 0 8.5M6 43h31" />
      <path className="acc-line" d="M17 13c-1.8-2.5 1.8-3.5 0-7M25 13c-1.8-2.5 1.8-3.5 0-7" />
    </>
  ),
  route: (
    <>
      <path className="dots" d="M8 38c8 0 6-12 15-12s9-12 17-12" />
      <circle cx="8" cy="38" r="3.4" />
      <circle className="acc" cx="40" cy="14" r="3.4" />
    </>
  ),
  mail: (
    <>
      <rect x="5" y="11" width="38" height="26" rx="3" />
      <path d="M5.5 13 24 26l18.5-13" />
    </>
  ),
  linkedin: (
    <>
      <rect x="6" y="6" width="36" height="36" rx="6" />
      <path d="M15 21v13M15 15.5v.5M22 34V21M22 27c0-3.7 2.3-6 5.3-6s4.7 2.2 4.7 5.6V34" />
    </>
  ),
};

/** One icon by name; decorative unless given a label. */
export default function Icon({ name, label, className = "" }) {
  return (
    <svg className={`icon ${className}`.trim()} viewBox="0 0 48 48" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : "true"}>
      {ICONS[name]}
    </svg>
  );
}
