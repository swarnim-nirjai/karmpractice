# The painted scenes

Every picture and film on the site is drawn here as an oil painting on canvas, lit from the
upper left, and rendered by headless Chrome (no other tool is needed; Chrome encodes the WebP
files and, through WebCodecs, the WebM and MP4 films).

- `kit.mjs`: the material. What is paint on the picture plane (hills, fields, roads, clouds) is
  `laid` in, with no shadow or edge; each object is set in with the `cut`, `raised`, `far` or `flat`
  filter: a soft shadow beneath it and its form modelled by the key light (edges turned toward
  it lighter, edges away darker; `far` pieces cooled toward the sky). `render.mjs` then passes
  the frame through the `oil` filter once, so the vector edges soften and waver as a loaded
  brush leaves them and the colour deepens, and lays the brush over it: `brush()` scatters a
  field of thousands of short rounded strokes, long and level above the scene's horizon, short
  and fanning with the perspective below it, each a little lighter or darker than mid-grey;
  blended in overlay and lit by the `relief` filter, they are the paint. The varnish, the
  linen of the canvas showing through, the warm key light and the vignette, is not baked into
  the stills: `Scene.css` lays it on in the page so a film, its still and the parallax layers
  all match (`light()` bakes the same finish into previews and the thumbnails). The stocks
  and the pieces (sun, trees, hills, roads, books, rooms, furniture, buildings) are here too.
  Chrome's lighting filters turn black inside a mirrored group, so anything flipped with
  `scale(-1 1)` is mirrored first and filtered after; and `surfaceScale` is a plain multiplier,
  never scaled with the scene.
- `grid.mjs`: the graph-paper grid behind the pages, drawn as irregular ink dots into three
  SVG tiles in `public/media` (ink on ivory, ivory on midnight, midnight on marigold).
- `figures.mjs`: the people. `person(x, y, h, options)` paints a figure in true proportion
  (about seven and a half heads), faceless, from a few layers: the far limbs a shade darker,
  the near arm laid over the body with its own shadow, a soft contact shadow where it stands.
  The frame's brush is held back over them (a stroke is wider than a face) and each is given
  small dabs of its own and a shadow side.
  Poses in profile and facing the viewer, a walk cycle for the films, Western and Indian dress
  (kurta, sari, dupatta, turban), props (papers, a folder, a bag, a stick). They are scaled
  against the furniture and the road, never larger than the scene can carry. `_lineup.mjs`
  draws a line-up and a walk cycle to judge the kit.
- `outdoor.mjs`, `interiors.mjs`, `stories.mjs`, `textures.mjs`: the scenes, each a list of
  layers back to front, with its phone composition, its horizon for the brush (`brush:
  { horizon }`) and, where it is filmed, its moment `t`.
- `outputs.mjs`: every file the site uses, with sizes and byte budgets.
- `render.mjs`: the stills. `node design/paper/render.mjs` renders everything into
  `public/media`; add words to render only the files whose names contain them; `--preview`
  writes PNGs to `design/paper/preview` instead. Every picture is drawn until two fresh
  drawings agree: with the computer busy, Chrome can leave whole pieces out without any error.
  One wider than 3000 is drawn in slices and joined. `sheet.mjs` lays the previews out on
  contact sheets.
- `films.mjs`: the Home hero loop and the KARM intro, frame by frame, then encoded (`encode.mjs`). The
  brush field is drawn once and laid over every frame. A looping film runs the encoder over its
  last second before its first frame, so the paint does not soften at the join.
