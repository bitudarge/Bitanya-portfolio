const GAP = 24;
const EDGE = 14;
const HOLD = 0.38;

// The same scatter on every visit.
const noise = (i) => {
  const v = Math.sin(i * 127.1) * 43758.5453;
  return v - Math.floor(v);
};

const star = (x, y, r) => {
  const q = r * 0.16;
  return `M${x} ${y - r}Q${x + q} ${y - q} ${x + r} ${y}Q${x + q} ${y + q} ${x} ${y + r}Q${x - q} ${y + q} ${x - r} ${y}Q${x - q} ${y - q} ${x} ${y - r}Z`;
};

/** The ribbon that joins the Experience roles and fills in behind the bee. */
export function createRibbon(svg) {
  const band = svg.querySelectorAll("[data-band]");
  const stars = svg.querySelector("[data-stars]");
  const filled = svg.querySelector("[data-filled]");
  let width = 1;
  let shown = -1;

  function paint(gradient, stops, name) {
    gradient.setAttribute("x2", width);
    gradient.replaceChildren(
      ...stops.flatMap(({ el, x }) => {
        // Each color holds around its role, so blends between two stay short.
        const color = getComputedStyle(el).getPropertyValue(name).trim();
        return [-HOLD, HOLD].map((side) => {
          const stop = document.createElementNS("http://www.w3.org/2000/svg", "stop");
          stop.setAttribute("offset", (x + side * el.offsetWidth) / width);
          stop.setAttribute("stop-color", color);
          return stop;
        });
      })
    );
  }

  return {
    /** `y` gives the height of the flight path at `x`; `from` is where the ribbon starts. */
    measure({ from, to, height, stops, y }) {
      width = to;
      svg.setAttribute("width", to);
      svg.setAttribute("height", height);
      const top = [];
      const bottom = [];
      for (let x = from; x <= to; x += 12) {
        const half = (8 + 4 * Math.sin(x / 130)) * Math.min(1, (x - from) / 160);
        top.push(`${x} ${(y(x) - half).toFixed(1)}`);
        bottom.unshift(`${x} ${(y(x) + half).toFixed(1)}`);
      }
      band.forEach((el) => el.setAttribute("d", `M${top.join("L")}L${bottom.join("L")}Z`));
      let d = "";
      for (let x = from + 60, i = 1; x < to; x += GAP * (0.6 + noise(i) * 0.8), i++) {
        const side = i % 2 ? 1 : -1;
        const away = noise(i + 500) ** 2 * 22;
        d += star(x, y(x) + side * (EDGE * 0.4 + away), 4 + noise(i + 900) ** 2 * 8);
      }
      stars.setAttribute("d", d);
      paint(svg.querySelector("[data-tint]"), stops, "--mark");
      paint(svg.querySelector("[data-glint]"), stops, "--star");
      shown = -1;
    },
    /** Colors the ribbon up to `x`. */
    fill(x) {
      const next = Math.round(x);
      if (next === shown) return;
      shown = next;
      filled.setAttribute("width", Math.max(0, next));
    },
  };
}
