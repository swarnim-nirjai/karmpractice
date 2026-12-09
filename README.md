# KARM Practice

The website of **KARM Practice** (Knowledge and Research Mobilisation) by Meenakshi Bharti.

The site has six pages, chosen from a glass navigation bar at the top: Home, KARM, Practice, Stories, About and Chat. Every page reads downwards, and on each one a continuous hand-drawn line draws the page’s original illustrations as the reader scrolls, staying connected going forwards and backwards. **KARM** is the whole journey from start to finish; the other pages show its parts.

## Running it

Needs [Node.js](https://nodejs.org) 20.19 or later.

```sh
npm install
npm run dev       # development server
npm run build     # production build, in dist/
npm run preview   # serve the production build locally
```

The build in `dist/` is a static site. Pages have their own addresses (`/karm`, `/stories`…), so the server must answer every address with `index.html` (as karmpractice.com already does).

## How it is organised

```
src/
├── main.jsx, App.jsx   entry point, and each page with its line
├── pages.js            the pages, the chapters each shows, and moving between them
├── site.js             the contact email
├── sections/           the chapters: Home (and the story), Why mobilisation, Practice, Book, About, Engage
├── components/         header and navigation, buttons, forms, privacy notice, drawings
├── engine/             the site’s behaviour, in plain JavaScript (no React)
│   ├── index.js        start-up, the pen following the reader, resizing
│   ├── mode.js         downwards layout (the old sideways one is switched off here)
│   ├── fit.js          scales a crowded block so no page needs scrolling up and down
│   ├── scroll.js       mouse wheel, keyboard and in-page links
│   ├── reveal.js       text and marks appearing as they come into view
│   └── line/           the one line: drawing data, shapes, connectors, building and drawing
├── styles/             fonts, design tokens, text styles and the page layout
└── assets/             fonts and the portrait
```

React renders the content. The engine reads it: every place the line draws is marked with `data-art` (an original drawing, the arch over the portrait, the infinity, the points under the steps…), and the engine joins these into one line, in page order.

Design: Palette A (Midnight `#14213D`, Ivory `#F7F3EA`, Burgundy `#7A1F3D`, Marigold `#F2A541`); headings in Montserrat Bold, sub-headings in Calistoga, text in Montserrat, and Caveat for the handwritten notes on the line.

## The forms

Neither form sends anything through the site. *Share your research journey* and *Sign-up* each write the answers out as an email to the address in `src/site.js`, laid out as on the form, and offer to open it in Gmail, Outlook on the web or a mail app, or to copy it; the visitor sends it from their own mailbox. To connect either to a service instead, change its `compose` function or `useDraft` in `src/components/Forms.jsx`.
