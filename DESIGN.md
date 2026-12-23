# Design

The home page is one page scroll turned into three moves: a sideways track (Home, About, Experience), clouds that close and clear, then ordinary vertical sections. The look is white and light blue with navy ink; soft pink and light yellow are small accents: the frame of the portrait, tags, photo notes, sparkles and the pink hover (`.mark` in `index.css`). Figtree is the only typeface.

- `src/world/scroll.js` owns layout. It measures once per resize, then only writes transforms, so scrolling never forces layout. Background color comes from each section's `data-bg`.
- Projects slides up under the end of the track by a negative margin of one screen, while the clouds hide both.
- `Gate` is the set of clouds that covers the screen. It is used for the opening, the move into Projects, and far menu jumps, where `App.jsx` closes it, moves the page behind it and clears it.
- `src/world/stage.js` is one transparent canvas above the page that draws only the bee. A world unit is a CSS pixel at z = 0, so she lines up with the DOM. She flies to the nearest `data-perch`, except along the Experience flight, during the cloud transition, and in Contact (`data-chase`), where she follows the pointer and `trail.js` draws behind her.
- The Experience flight path is computed in `scroll.js` and never drawn; only the sparkles in `sparkle.js` show it. Role text sits above its peaks and below its valleys so she never covers it.
- `part.js` moves the Home clouds out of the way of the mouse or a finger. `scroll.js` listens to touch events because pointer events stop once the page scrolls.
- `data-host` marks a card whose perch the bee flies to while the mouse is on it.
- Photos carry their size in `involvementStory.json`, so images that load late do not move the page under links such as `/#contact`.
- The Contact trail canvas is fixed to the screen, because the section is shorter than the screen and its edge would cut the trail.
- `data-float` marks photos and clouds that drift with the pointer and scroll.
- The canvas ignores the pointer. The phone menu uses `<dialog>`, whose top layer sits above it.
- Reduced motion, no WebGL 2, or a window under 480px tall gives `data-plain`: the same content as a normal page, without three.js being downloaded.
- The full-length opening plays once per browser session. Later visits and direct links such as `/#projects` get a shorter one.
- `/connect` keeps its own colors and fonts, because it matches the printed NFC card.
