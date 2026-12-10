# KARM Practice

The website of **KARM Practice** (Research Impact Journey Diagnostics) by Meenakshi Bharti.

The site has six pages, chosen from a glass navigation bar at the top: Home, KARM, Practice, Stories, About and Chat. **KARM** is the one page with the continuous hand-drawn line: as the reader scrolls down, it draws the original illustrations and stays connected going forwards and backwards. The other five are plain pages of text, cards and steps, with no line.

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
├── main.jsx, App.jsx   entry point; KARM with its line, the other pages without
├── router.js           the pages and moving between them
├── site.js             contact email, LinkedIn, tagline and the booking link
├── karm/               the KARM page: its chapters, drawn through by the line
├── views/              Home, Practice, Stories, About and Chat, and the parts they share
├── components/         header and navigation, buttons, forms, icons, privacy notice, drawings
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

Design: Palette A (Midnight `#14213D`, Ivory `#F7F3EA`, Burgundy `#7A1F3D`, Marigold `#F2A541`); headings in Montserrat Bold, sub-headings in Calistoga, text in Montserrat, and Caveat for the handwritten notes.

“Book a Conversation” buttons go to the hello form on Chat until a booking tool exists: put its address in `BOOKING_URL` in `src/site.js` and every button will open it instead.

## The forms

Neither form sends anything through the site. *Say hello* (on Chat) and *Get new stories by email* (on Stories) each write the answers out as an email to the address in `src/site.js`, laid out as on the form, and offer to open it in Gmail, Outlook on the web or a mail app, or to copy it; the visitor sends it from their own mailbox. To connect either to a service instead, change its `compose` function or `useDraft` in `src/components/Forms.jsx`.
