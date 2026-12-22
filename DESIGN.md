# Design

The home page is one page scroll turned into three moves: a sideways track, a dive into the flower at its end, then ordinary vertical sections.

- `src/world/scroll.js` owns layout. It measures once per resize, then only writes transforms, so scrolling never forces layout. Honeycomb fill, background color and the photo pile are driven from here.
- `src/world/stage.js` is one transparent canvas above the page. A world unit is a CSS pixel at z = 0, so models line up with DOM elements: `data-name`, `data-members` and `data-bloom` mark where models go, and `data-perch` marks where the bee may hover (`data-land` makes it land).
- The canvas ignores the pointer. The menu and dialogs use `<dialog>`, whose top layer sits above it.
- Letters are stroke paths inflated into tubes (`letters.js`), so no 3D font ships. A new letter needs an entry in `GLYPHS`.
- Reduced motion, no WebGL 2, or a window under 480px tall gives `data-plain`: the same content as a normal page, without three.js being downloaded.
- The bee's wake-up plays once per browser session. Direct links such as `/#projects` skip it.
- `/connect` keeps its own colors and fonts, because it matches the printed NFC card.
