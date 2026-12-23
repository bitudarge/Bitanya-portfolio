import { cloudUrl } from "./Cloud";

// Centre in % of the screen, then the way each cloud leaves, in screens.
const CLOUDS = [
  ["wisp-1", 50, 50, 0.3, -1.4],
  ["puff-3", 14, 18, -1.3, -0.7],
  ["puff-2", 86, 16, 1.3, -0.7],
  ["puff-4", 50, 12, -0.3, -1.3],
  ["puff-1", 6, 58, -1.5, 0.1],
  ["puff-4", 95, 56, 1.5, 0.1],
  ["puff-2", 32, 66, -1.2, 0.7],
  ["puff-3", 72, 70, 1.2, 0.7],
  ["puff-1", 50, 98, 0.1, 1.3],
  ["puff-4", 12, 100, -1.1, 0.9],
  ["puff-1", 90, 102, 1.1, 0.9],
];

/** Clouds that close over the screen; `scroll.js` positions them. */
export function Gate() {
  return (
    <div data-gate className="gate" aria-hidden="true">
      <div data-sheet className="gate-sheet" />
      {CLOUDS.map(([name, x, y, dx, dy], i) => (
        <img key={i} src={cloudUrl(name)} alt="" data-dx={dx} data-dy={dy} style={{ left: `${x}%`, top: `${y}%` }} />
      ))}
    </div>
  );
}
