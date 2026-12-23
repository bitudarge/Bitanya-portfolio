/** The ribbon that joins the Experience roles and fills in behind the bee. */
export function createRibbon(svg) {
  const band = svg.querySelectorAll("[data-band]");
  const filled = svg.querySelector("[data-filled]");
  let shown = -1;

  return {
    /** `y` gives the height of the flight path at `x`; `from` is where the ribbon starts. */
    measure({ from, to, height, y }) {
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
      shown = -1;
    },
    /** Fills the ribbon up to `x`. */
    fill(x) {
      const next = Math.round(x);
      if (next === shown) return;
      shown = next;
      filled.setAttribute("width", Math.max(0, next));
    },
  };
}
