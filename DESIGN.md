# Design

The home page is one page scroll turned into three moves: a sideways track (Home, About, Experience), clouds that close and clear, then ordinary vertical sections. The look is white and light blue with navy ink; pink and yellow only touch text.

- `src/world/scroll.js` owns layout. It measures once per resize, then only writes transforms, so scrolling never forces layout. Background color comes from each section's `data-bg`.
- Projects slides up under the end of the track by a negative margin of one screen, while the clouds hide both.
- `Gate` is the set of clouds that covers the screen. It is used for the opening, the move into Projects, and far menu jumps, where `App.jsx` closes it, moves the page behind it and clears it.
- `src/world/stage.js` is one transparent canvas above the page that draws only the bee. A world unit is a CSS pixel at z = 0, so she lines up with the DOM. She flies to the nearest `data-perch`, except on the Experience path, during the cloud transition, and in Contact (`data-chase`), where she follows the pointer and `trail.js` draws behind her.
- The dotted Experience path is computed in `scroll.js`. Its dark part ends at the bee's real position, and role text sits above peaks and below valleys so she never covers it.
- `data-float` marks photos and clouds that drift with the pointer and scroll.
- The canvas ignores the pointer. The phone menu and dialogs use `<dialog>`, whose top layer sits above it.
- Reduced motion, no WebGL 2, or a window under 480px tall gives `data-plain`: the same content as a normal page, without three.js being downloaded.
- The full-length opening plays once per browser session. Later visits and direct links such as `/#projects` get a shorter one.
- `/connect` keeps its own colors and fonts, because it matches the printed NFC card.
