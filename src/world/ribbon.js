const HOLD = 0.38;

/** The ribbon that joins the Experience roles and fills in behind the bee. */
export function createRibbon(svg) {
  const band = svg.querySelectorAll("[data-band]");
  const filled = svg.querySelector("[data-filled]");
  let width = 1;
  let shown = -1;

  function paint(stops) {
    const gradient = svg.querySelector("[data-tint]");
    gradient.setAttribute("x2", width);
    gradient.replaceChildren(
      ...stops.flatMap(({ el, x }) => {
        // Each color holds around its role, so blends between two stay short.
        const color = getComputedStyle(el).getPropertyValue("--mark").trim();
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
      paint(stops);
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
