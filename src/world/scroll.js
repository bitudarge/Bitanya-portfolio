import { createRibbon } from "./ribbon";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v) => v * v * (3 - 2 * v);

// The cloud transition, in screens of scroll. Halfway through, the track is
// swapped for Projects, whose top is then just below the screen.
const CROSSING = 2;

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/**
 * Turns page scroll into the site's layout: a sideways track, clouds that cover
 * its end, then vertical sections. Reads positions once in `measure()`, so
 * `update()` only writes transforms.
 */
export function createScroll(root) {
  const q = (s) => root.querySelector(s);
  const all = (s) => [...root.querySelectorAll(s)];
  const sideways = q("[data-sideways]");
  const inner = q("[data-inner]");
  const track = q("[data-track]");
  const backdrop = q("[data-backdrop]");
  const header = q("header");
  const ribbon = createRibbon(q("[data-ribbon]"));
  const sheet = q("[data-sheet]");
  const gate = q("[data-gate]");
  const puffs = [...gate.querySelectorAll("img")].map((el) => ({
    el,
    dx: Number(el.dataset.dx),
    dy: Number(el.dataset.dy),
  }));
  const m = { W: 1, H: 1, distance: 1, end: 1 };
  const path = { left: 0, width: 1, first: 0, step: 1, mid: 0, height: 0 };
  let colors = [];
  let clouds = [];
  let floats = [];
  let stops = [];

  // The mouse or a finger, in screen pixels.
  const pointer = { x: 0, y: 0, active: false, touch: false };
  // `bee` is written by the stage; `glow` is 1 when she is right at a role.
  const state = { offset: 0, gate: 0, crossing: 0, route: null, glow: 0, heading: 1, pointerX: 0, pointerY: 0, pointer, bee: null, m };

  const onMove = (e) => {
    if (e.pointerType !== "touch") Object.assign(pointer, { x: e.clientX, y: e.clientY, active: true, touch: false });
  };
  // Touch events keep coming while the page scrolls; pointer events do not.
  const onTouch = (e) => {
    const { clientX, clientY } = e.touches[0];
    Object.assign(pointer, { x: clientX, y: clientY, active: true, touch: true });
  };
  const onLeave = () => (pointer.active = false);
  const listeners = [
    [window, "pointermove", onMove],
    [window, "touchstart", onTouch],
    [window, "touchmove", onTouch],
    [window, "touchend", onLeave],
    [window, "touchcancel", onLeave],
    [document.documentElement, "mouseleave", onLeave],
  ];
  listeners.forEach(([on, type, fn]) => on.addEventListener(type, fn, { passive: true }));

  const routeY = (x) => path.mid + Math.cos(((x - path.first) / path.step) * Math.PI) * -path.height;

  function measureRoute() {
    const items = all("[data-stop]");
    const panel = items[0].closest("[data-panel]");
    const screen = panel.offsetHeight;
    path.left = panel.offsetLeft;
    path.width = panel.offsetWidth;
    path.first = items[0].offsetLeft;
    path.step = items[1].offsetLeft - items[0].offsetLeft;
    path.mid = screen * 0.57;
    path.height = screen * 0.07;
    stops = items.map((el) => ({ el, x: el.offsetLeft }));
    stops.forEach(({ el, x }) => el.style.setProperty("--y", `${routeY(x)}px`));
    ribbon.measure({ from: path.first - path.step * 0.55, to: path.width + (m.H * CROSSING) / 4, height: screen, stops, y: routeY });
  }

  function measure() {
    m.W = inner.clientWidth;
    m.H = inner.clientHeight;
    m.distance = Math.max(1, track.offsetWidth - m.W);
    m.end = m.distance + m.H * CROSSING;
    sideways.style.height = `${m.end + m.H}px`;

    // Colours live on one axis, page scroll. Later sections hold theirs until the next is near.
    colors = [];
    all("[data-bg]").forEach((el) => {
      const color = rgb(el.dataset.bg);
      if (track.contains(el)) {
        colors.push({ at: clamp(el.offsetLeft + el.offsetWidth / 2 - m.W / 2, 0, m.distance), color });
        return;
      }
      colors.push({ at: el.offsetTop - m.H * 0.85, color: colors.at(-1).color });
      colors.push({ at: el.offsetTop - m.H * 0.35, color });
    });

    clouds = all("[data-cloud]").map((el) => ({ el, depth: Number(el.dataset.cloud) }));
    floats.forEach(({ el }) => (el.style.transform = ""));
    floats = all("[data-float]").map((el, i) => {
      const box = el.getBoundingClientRect();
      return { el, i, depth: Number(el.dataset.float), y: box.top + box.height / 2 + window.scrollY, h: box.height };
    });
    measureRoute();
    drawn = "";
  }

  function mix(at) {
    let i = 0;
    while (i < colors.length - 2 && at > colors[i + 1].at) i++;
    const [a, b] = [colors[i], colors[i + 1]];
    const k = smooth(clamp((at - a.at) / Math.max(1, b.at - a.at)));
    return a.color.map((c, n) => Math.round(c + (b.color[n] - c) * k)).join(" ");
  }

  let drawn = "";
  const redrawn = (key) => drawn !== (drawn = key);

  /** Clouds that part and close in place: 0 is an open sky, 1 covers the screen. */
  function cover(value) {
    if (!redrawn(`cover ${value}`)) return;
    gate.style.visibility = value > 0 ? "" : "hidden";
    sheet.style.opacity = smooth(clamp((value - 0.5) / 0.4));
    puffs.forEach(({ el, dx, dy }, i) => {
      const away = 1 - smooth(clamp(value * 1.3 - (i % 4) * 0.1));
      el.style.transform = `translate3d(${dx * m.W * away}px, ${dy * m.H * away}px, 0) scale(${1 + away * 0.35})`;
      el.style.opacity = clamp((1 - away) * 5);
    });
  }

  /**
   * One bank of clouds between sections, at `t` from 0 to 1. It follows an arc
   * that turns the track's sideways travel into the page's upward travel. The
   * arc never slows to a stop, and at 0.5 every cloud is at its covering spot.
   */
  function sweep(t) {
    if (!redrawn(`sweep ${t}`)) return;
    const long = Math.max(m.W, m.H);
    const across = (m.W + long * 0.48) / 0.75;
    const up = (m.H * 1.05 + long * 0.26) / 0.75;
    gate.style.visibility = t > 0 && t < 1 ? "" : "hidden";
    sheet.style.opacity = smooth(clamp((0.34 - Math.abs(t - 0.5)) / 0.22));
    puffs.forEach(({ el }, i) => {
      const near = 1 + (i % 4) * 0.12;
      el.style.transform = `translate3d(${across * near * ((1 - t) ** 2 - 0.25)}px, ${up * near * (0.25 - t * t)}px, 0)`;
      el.style.opacity = 1;
    });
  }

  let lastColor = "";
  let lastY = window.scrollY;
  function update(now, veil) {
    const y = window.scrollY;
    if (Math.abs(y - lastY) > 1) state.heading = Math.sign(y - lastY);
    lastY = y;
    state.crossing = clamp((y - m.distance) / (m.end - m.distance));
    const closing = clamp(state.crossing * 2);
    const down = state.crossing >= 0.5;
    // The track coasts to a stop under the clouds instead of halting at its end.
    state.offset = clamp(y, 0, m.distance) + (m.H * CROSSING * (1 - (1 - closing) ** 2)) / 4;
    const aimX = pointer.active && !pointer.touch ? (pointer.x / m.W) * 2 - 1 : 0;
    const aimY = pointer.active && !pointer.touch ? (pointer.y / m.H) * 2 - 1 : 0;
    state.pointerX += (aimX - state.pointerX) * 0.06;
    state.pointerY += (aimY - state.pointerY) * 0.06;
    track.style.transform = `translate3d(${-state.offset}px, 0, 0)`;
    inner.style.opacity = down ? 0 : 1;
    root.toggleAttribute("data-down", down);

    const color = mix(y);
    if (color !== lastColor) {
      backdrop.style.backgroundColor = `rgb(${color})`;
      header.style.setProperty("--now", `rgb(${color})`);
    }
    lastColor = color;

    state.gate = 1 - Math.abs(state.crossing * 2 - 1);
    if (veil > 0) cover(Math.max(state.gate, veil));
    else sweep(state.crossing);

    clouds.forEach(({ el, depth }, i) => {
      const dx = state.offset * depth + Math.sin(now / 3400 + i * 1.9) * 12;
      el.style.transform = `translate3d(${dx}px, ${Math.cos(now / 4100 + i * 2.3) * 8}px, 0)`;
    });
    floats.forEach(({ el, i, depth, y: center, h }) => {
      const from = center - y - m.H / 2;
      if (Math.abs(from) > m.H + h) return;
      const dx = -state.pointerX * depth * 46 + Math.sin(now / 2600 + i * 2.1) * depth * 12;
      const dy = -state.pointerY * depth * 30 + Math.cos(now / 3100 + i * 1.7) * depth * 12 + from * depth * 0.16;
      el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    });

    const ride = m.W * (m.W < 700 ? 0.42 : 0.5);
    const at = ride + state.offset - path.left;
    state.route = state.crossing < 0.5 && at > 0 && at < path.width ? { x: ride, y: routeY(at) } : null;
    const reached = clamp((state.bee?.x ?? ride) + state.offset - path.left, 0, path.width);
    // The last stretch fills on its own, as the bee leaves the path for the clouds.
    ribbon.fill(reached + smooth(clamp(state.crossing / 0.3)) * m.W);
    state.glow = Math.max(...stops.map(({ x }) => clamp(1.25 - Math.abs(reached - x) / 170)));
    return state;
  }

  /** Page scroll position that brings `el` into view. */
  function positionOf(el) {
    if (!track.contains(el)) return el.getBoundingClientRect().top + window.scrollY;
    const x = el.getBoundingClientRect().left - track.getBoundingClientRect().left;
    return clamp(el.matches("[data-panel]") ? x : x - m.W * 0.3, 0, m.distance);
  }

  return {
    state,
    measure,
    update,
    positionOf,
    destroy() {
      listeners.forEach(([on, type, fn]) => on.removeEventListener(type, fn));
    },
  };
}
