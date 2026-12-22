const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v) => v * v * (3 - 2 * v);

// The cloud transition, in screens of scroll: closing, closed, then clearing.
// Projects slides up under the last screen of the track while clouds hide both.
const CLOSE = 0.75;
const CLEAR_FROM = 0.5;
const CLEAR = 0.65;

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
  const route = q("[data-route]");
  const flown = q("[data-flown]");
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

  // `bee` is written by the stage; the flown part of the route ends at her.
  const state = { offset: 0, gate: 0, crossing: 0, route: null, heading: 1, pointerX: 0, pointerY: 0, bee: null, m };

  const pointer = { x: 0, y: 0 };
  const onMove = (e) => {
    if (e.pointerType === "touch") return;
    pointer.x = (e.clientX / m.W) * 2 - 1;
    pointer.y = (e.clientY / m.H) * 2 - 1;
  };
  window.addEventListener("pointermove", onMove, { passive: true });

  const routeY = (x) => path.mid + Math.cos(((x - path.first) / path.step) * Math.PI) * -path.height;

  function measureRoute() {
    const panel = route.parentElement;
    const items = all("[data-stop]");
    const screen = panel.offsetHeight;
    path.left = panel.offsetLeft;
    path.width = panel.offsetWidth;
    path.first = items[0].offsetLeft;
    path.step = items[1].offsetLeft - items[0].offsetLeft;
    path.mid = screen * 0.57;
    path.height = screen * 0.07;
    stops = items.map((el) => ({ el, x: el.offsetLeft, passed: false }));
    stops.forEach(({ el, x }) => el.style.setProperty("--y", `${routeY(x)}px`));
    let d = "";
    for (let x = 0; x <= path.width; x += 12) d += `${d ? "L" : "M"}${x} ${routeY(x).toFixed(1)}`;
    route.querySelectorAll("path").forEach((p) => p.setAttribute("d", d));
  }

  function measure() {
    m.W = inner.clientWidth;
    m.H = inner.clientHeight;
    m.distance = Math.max(1, track.offsetWidth - m.W);
    m.end = m.distance + m.H * (CLOSE + 1);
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
  }

  function mix(at) {
    let i = 0;
    while (i < colors.length - 2 && at > colors[i + 1].at) i++;
    const [a, b] = [colors[i], colors[i + 1]];
    const k = smooth(clamp((at - a.at) / Math.max(1, b.at - a.at)));
    return a.color.map((c, n) => Math.round(c + (b.color[n] - c) * k)).join(" ");
  }

  /** Draws the clouds: 0 is an open sky, 1 covers the screen. */
  let drawn = -1;
  function cover(value) {
    if (value === drawn) return;
    drawn = value;
    gate.style.visibility = value > 0 ? "" : "hidden";
    sheet.style.opacity = smooth(clamp((value - 0.45) / 0.45));
    puffs.forEach(({ el, dx, dy }, i) => {
      const away = 1 - smooth(clamp(value * 1.3 - (i % 4) * 0.1));
      el.style.transform = `translate3d(${dx * away * m.W}px, ${dy * away * m.H}px, 0) scale(${1 + away * 0.35})`;
      el.style.opacity = clamp((1 - away) * 5);
    });
  }

  let lastColor = "";
  let lastY = window.scrollY;
  function update(now, veil) {
    const y = window.scrollY;
    if (Math.abs(y - lastY) > 1) state.heading = Math.sign(y - lastY);
    lastY = y;
    state.offset = clamp(y, 0, m.distance);
    state.pointerX += (pointer.x - state.pointerX) * 0.06;
    state.pointerY += (pointer.y - state.pointerY) * 0.06;
    track.style.transform = `translate3d(${-state.offset}px, 0, 0)`;
    inner.style.opacity = y > m.end - m.H * 0.8 ? 0 : 1;
    root.toggleAttribute("data-down", y > m.end - m.H * 0.8);

    const color = mix(y);
    if (color !== lastColor) {
      backdrop.style.backgroundColor = `rgb(${color})`;
      root.style.setProperty("--now", `rgb(${color})`);
    }
    lastColor = color;

    const closing = clamp((y - m.distance) / (m.H * CLOSE));
    const clearing = clamp((y - (m.end - m.H * CLEAR_FROM)) / (m.H * CLEAR));
    state.gate = Math.min(closing, 1 - clearing);
    state.crossing = clamp((y - m.distance) / (m.end - m.distance + m.H * (CLEAR - CLEAR_FROM)));
    cover(Math.max(state.gate, veil));

    clouds.forEach(({ el, depth }) => {
      el.style.transform = `translate3d(${state.offset * depth}px, 0, 0)`;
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
    flown.setAttribute("width", reached);
    stops.forEach((stop) => {
      const passed = reached > stop.x - 4;
      if (passed !== stop.passed) stop.el.toggleAttribute("data-passed", passed);
      stop.passed = passed;
    });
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
      window.removeEventListener("pointermove", onMove);
    },
  };
}
