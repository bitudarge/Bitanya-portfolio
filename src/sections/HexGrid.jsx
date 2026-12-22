const HEX = Array.from({ length: 6 }, (_, i) => {
  const a = (Math.PI / 3) * i - Math.PI / 2;
  return `${(Math.cos(a) * 10).toFixed(2)},${(Math.sin(a) * 10).toFixed(2)}`;
}).join(" ");
const STEP_X = 18.6;
const STEP_Y = 16.1;

/**
 * Honeycomb where `filled` of the cells hold honey. The scroll engine fills
 * them as the panel arrives, or drains the rest when `drains` is set; the
 * markup itself is always the final state.
 */
export function HexGrid({ id, rows, filled, drains, label, className }) {
  const widest = Math.max(...rows);
  const even = rows.every((n) => n === widest);
  const total = rows.reduce((a, b) => a + b, 0);
  const cells = rows.flatMap((n, row) => {
    const shift = even ? (row % 2) * (STEP_X / 2) : ((widest - n) * STEP_X) / 2;
    return Array.from({ length: n }, (_, col) => [shift + col * STEP_X + 10, row * STEP_Y + 11]);
  });
  const width = widest * STEP_X + (even ? STEP_X / 2 : 0) + 1.4;
  const height = (rows.length - 1) * STEP_Y + 22;
  return (
    <svg
      id={id}
      className={className}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={label}
      data-fill={drains ? total - filled : filled}
      {...(drains && { "data-drains": "" })}
    >
      {cells.map(([x, y], i) => {
        const on = drains ? i >= total - filled : i < filled;
        return (
          <g key={i} data-cell {...(on && { "data-on": "" })} transform={`translate(${x} ${y})`}>
            <polygon className="cell" points={HEX} />
            <polygon className="honey" points={HEX} />
            <ellipse className="shine" cx="-3" cy="-4" rx="2.2" ry="1.2" transform="rotate(-32 -3 -4)" />
          </g>
        );
      })}
    </svg>
  );
}
