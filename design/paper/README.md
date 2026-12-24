# The paper scenes

Every picture and film on the site is drawn here, as layered card lit from the upper left, and
rendered by headless Chrome (no other tool is needed; Chrome encodes the WebP files and, through
MediaRecorder, the WebM and MP4 films).

- `kit.mjs`: the material (the `cut`, `raised`, `far` and `flat` filters: contact and ambient
  shadows, a sliver of light along the cut edges, paper tooth), the stocks and the pieces
  (hills, roads, books, rooms, furniture, buildings).
- `figures.mjs`: the people. `person(x, y, h, options)` cuts a figure in true proportion
  (about seven and a half heads), faceless, from a few layers of card: the far limbs a shade
  darker, the near arm cut apart so its shadow falls on the body, a soft contact shadow where
  it stands. Poses in profile and facing the viewer, a walk cycle for the films, Western and
  Indian dress (kurta, sari, dupatta, turban), props (papers, a folder, a bag, a stick). They
  are scaled against the furniture and the road, never larger than the scene can carry.
  `_lineup.mjs` draws a line-up and a walk cycle to judge the kit.
- `outdoor.mjs`, `interiors.mjs`, `stories.mjs`, `textures.mjs`: the scenes, each a list of
  layers back to front, with its phone composition and, where it is filmed, its moment `t`.
- `outputs.mjs`: every file the site uses, with sizes and byte budgets.
- `render.mjs`: the stills. `node design/paper/render.mjs` renders everything into
  `public/media`; add words to render only the files whose names contain them; `--preview`
  writes PNGs to `design/paper/preview` instead. `sheet.mjs` lays the previews out on contact
  sheets.
- `films.mjs`: the Home hero loop and the KARM intro, frame by frame, then encoded (`encode.mjs`).
