# Design

The home page is one page scroll turned into three moves: a sideways track (Home, About, Experience), clouds that close and clear, then ordinary vertical sections. The look is white and light blue with navy ink; soft pink and light yellow are small accents: the Experience ribbon and company names, roles in Involvement, link underlines and the bee's sparkles. About stays navy and white, so the tool logos are its only color. On hover, links and titles change color, with no glow or fill behind them. Figtree is the only typeface.

- `src/world/scroll.js` owns layout. It measures once per resize, then only writes transforms, so scrolling never forces layout. Background color comes from each section's `data-bg`.
- Projects slides up under the end of the track by a negative margin of one screen, while the clouds hide both.
- `Gate` is the set of clouds that covers the screen. It is used for the opening, the move into Projects, and far menu jumps, where `App.jsx` closes it, moves the page behind it and clears it. Between Experience and Projects they close from every side and part again, like the opening, while the track coasts to a stop. A slight drift, left and then up, keeps them moving while fully closed; without it they seem stuck.
- The clouds follow the scroll in both directions and never lock it. If scrolling stops among them, `carry` in `App.jsx` finishes the crossing, so they never rest half closed. It starts at the speed the page still has; starting from rest made the scroll visibly stall. Scrolling back turns it around.
- `src/world/stage.js` is one transparent canvas above the page that draws only the bee. A world unit is a CSS pixel at z = 0, so she lines up with the DOM. She flies to the nearest `data-perch`, except along the Experience flight, during the cloud transition, and in Contact (`data-chase`), where she follows the pointer and `trail.js` draws behind her.
- `ribbon.js` draws the Experience flight path as a ribbon that fills up to the bee in one soft pink. It has no sparkles, dots or markers, so it does not read as a timeline. Role text sits above its peaks and below its valleys so she never covers it. On phones the path runs near the top and all role text sits below it. Tools are logos without names or fills.
- The Home clouds drift gently and do not react to the pointer. Only the bee follows it there. `scroll.js` listens to touch events because pointer events stop once the page scrolls.
- `data-host` marks a card whose perch the bee flies to while the mouse is on it.
- Photos carry their size in `involvementStory.json`, so images that load late do not move the page under links such as `/#contact`.
- The Contact trail canvas is fixed to the screen, because the section is shorter than the screen and its edge would cut the trail.
- `data-float` marks photos and clouds that drift with the pointer and scroll.
- The canvas ignores the pointer. The phone menu uses `<dialog>`, whose top layer sits above it.
- Reduced motion, no WebGL 2, or a window under 480px tall gives `data-plain`: the same content as a normal page, without three.js being downloaded.
- The full-length opening plays once per browser session. Later visits and direct links such as `/#projects` get a shorter one.
- `src/place.js` remembers the scroll position when someone opens the journal. The browser’s Back button and the journal’s “Back to …” link both return there, since the page sets its own scroll position on load.
- The build writes one HTML file per story and `sitemap.xml` from `src/journal/posts/posts.json` (`vite.config.js`), so a new story reaches search engines without extra steps.
- `/connect` keeps its own colors and fonts, because it matches the printed NFC card.
