const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v) => v * v * (3 - 2 * v);
const DIVE_SCREENS = 0.85;

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/**
 * Turns page scroll into the site's layout: a sideways track, a dive into the
 * flower at its end, then normal vertical sections. Reads positions once in
 * `measure()`, so `update()` only writes transforms.
 */
export function createScroll(root) {
  const q = (s) => root.querySelector(s);
  const all = (s) => [...root.querySelectorAll(s)];
  const sideways = q("[data-sideways]");
  const inner = q("[data-inner]");
  const track = q("[data-track]");
  const backdrop = q("[data-backdrop]");
  const pile = q("[data-pile]");
  const progress = q("[data-progress]");
  const m = { W: 1, H: 1, distance: 1, dive: 1 };
  let stops = [];
  let fills = [];
  let photos = [];
  let clouds = [];
  let pileTop = 0;
  let topPhoto = 10;
  const removers = [];
  const listen = (el, type, fn, opts) => {
    el.addEventListener(type, fn, opts);
    removers.push(() => el.removeEventListener(type, fn, opts));
  };

  const state = { offset: 0, dive: 0, past: 0, scroll: 0, m };

  function measure() {
    m.W = inner.clientWidth;
    m.H = inner.clientHeight;
    m.distance = Math.max(1, track.scrollWidth - m.W);
    m.dive = m.H * DIVE_SCREENS;
    sideways.style.height = `${m.distance + m.dive + m.H}px`;
    m.end = m.distance + m.dive;
    m.page = document.documentElement.scrollHeight;

    // Colour stops live on one axis: page scroll.
    stops = all("[data-bg]").map((el) => {
      const inTrack = track.contains(el);
      const at = inTrack
        ? clamp(el.offsetLeft + el.offsetWidth / 2 - m.W / 2, 0, m.distance)
        : el.offsetTop - m.H * 0.45;
      return { at, color: rgb(el.dataset.bg) };
    });
    // Hold the last track colour until the flower covers the screen.
    const first = stops.findIndex((s) => s.at > m.distance);
    if (first > 0) {
      stops[first].at = m.distance + m.dive * 0.7;
      stops.splice(first, 0, { at: m.distance + m.dive * 0.62, color: stops[first - 1].color });
      // Each later section keeps its own colour until the next one is near.
      for (let i = first + 2; i < stops.length; i += 2) {
        stops.splice(i, 0, { at: stops[i].at - m.H * 0.4, color: stops[i - 1].color });
      }
    }

    fills = all("[data-fill]").map((el) => {
      const cells = [...el.querySelectorAll("[data-cell]")];
      return {
        cells,
        changing: Number(el.dataset.fill),
        drains: "drains" in el.dataset,
        number: root.querySelector(`[data-number="${el.id}"]`),
        left: el.getBoundingClientRect().left - track.getBoundingClientRect().left,
        shown: -1,
      };
    });

    clouds = all("[data-cloud]").map((el) => ({ el, depth: Number(el.dataset.cloud) }));

    const box = pile.getBoundingClientRect();
    pileTop = box.top + window.scrollY;
    const cx = pile.clientWidth / 2;
    const cy = Math.min(pile.clientHeight / 2, m.H * 0.36);
    photos = [...pile.children].map((el, i) => ({
      el,
      x: cx - (el.offsetLeft + el.offsetWidth / 2) + Math.sin(i * 2.4) * m.W * 0.05,
      y: cy - (el.offsetTop + el.offsetHeight / 2) + Math.cos(i * 1.7) * m.H * 0.03,
      turn: Math.sin(i * 4.1) * 16,
      rest: Math.sin(i * 2.9) * 2.2,
      dragX: photos[i]?.dragX ?? 0,
      dragY: photos[i]?.dragY ?? 0,
    }));
  }

  function placePhoto(p, i) {
    const open = smooth(clamp((state.scroll + m.H * 0.92 - pileTop) / (m.H * 0.55) - i * 0.025));
    const away = 1 - open;
    p.el.style.transform = `translate3d(${p.x * away + p.dragX}px, ${p.y * away + p.dragY}px, 0) rotate(${
      p.turn * away + p.rest * open
    }deg)`;
  }

  function mix(at) {
    let i = 0;
    while (i < stops.length - 2 && at > stops[i + 1].at) i++;
    const [a, b] = [stops[i], stops[i + 1]];
    const k = smooth(clamp((at - a.at) / Math.max(1, b.at - a.at)));
    return a.color.map((c, n) => Math.round(c + (b.color[n] - c) * k)).join(" ");
  }

  let lastColor = "";
  function update() {
    const y = window.scrollY;
    state.scroll = y;
    state.offset = clamp(y, 0, m.distance);
    state.dive = clamp((y - m.distance) / m.dive);
    state.past = Math.max(0, y - m.end);
    if (progress) progress.style.transform = `scaleX(${clamp(y / Math.max(1,m.page-m.H))})`;
    track.style.transform = `translate3d(${-state.offset}px, 0, 0)`;

    const color = mix(y);
    if (color !== lastColor) backdrop.style.backgroundColor = `rgb(${color})`;
    lastColor = color;

    clouds.forEach(({ el, depth }) => {
      el.style.transform = `translate3d(${state.offset * depth}px, 0, 0)`;
    });

    fills.forEach((f) => {
      const p = clamp((m.W - (f.left - state.offset)) / (m.W * 0.34));
      const n = Math.round(p * f.changing);
      if (n === f.shown) return;
      f.shown = n;
      f.cells.forEach((cell, i) => cell.toggleAttribute("data-on", f.drains ? i >= n : i < n));
      if (f.number) f.number.textContent = `${Math.round((n / f.cells.length) * 100)}%`;
    });

    if (y + m.H * 1.5 > pileTop) photos.forEach(placePhoto);
    return state;
  }

  // Photos can be thrown around with a mouse; touch keeps scrolling and tapping.
  let drag = null;
  let suppressClick = false;
  listen(pile, "pointerdown", (e) => {
    const el = e.target.closest("[data-photo]");
    if (!el || e.pointerType === "touch" || e.button !== 0) return;
    const photo = photos.find((p) => p.el === el);
    drag = { photo, x: e.clientX - photo.dragX, y: e.clientY - photo.dragY, sx: e.clientX, sy: e.clientY };
    suppressClick = false;
    el.style.zIndex = ++topPhoto;
  });
  listen(window, "pointermove", (e) => {
    if (!drag) return;
    if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) suppressClick = true;
    if (!suppressClick) return;
    drag.photo.dragX = e.clientX - drag.x;
    drag.photo.dragY = e.clientY - drag.y;
  });
  const drop = () => (drag = null);
  listen(window, "pointerup", drop);
  listen(window, "pointercancel", drop);
  listen(pile, "dragstart", (e) => e.preventDefault());
  listen(
    pile,
    "click",
    (e) => {
      if (!suppressClick) return;
      e.stopPropagation();
      e.preventDefault();
      suppressClick = false;
    },
    true
  );

  /** Page scroll position that brings `el` into view. */
  function positionOf(el) {
    if (!track.contains(el)) return el.getBoundingClientRect().top + window.scrollY;
    const panel = el.closest("[data-panel]");
    const slack = Math.max(0, (m.W - panel.offsetWidth) / 2);
    return clamp(panel.offsetLeft - slack, 0, m.distance);
  }

  return {
    state,
    measure,
    update,
    positionOf,
    destroy() {
      removers.forEach((f) => f());
    },
  };
}
