import { useEffect, useRef } from "react";

const PUFFS = [
  [0.2, 0.66, 0.15], [0.8, 0.68, 0.14], [0.34, 0.5, 0.2], [0.66, 0.52, 0.19],
  [0.5, 0.38, 0.23], [0.5, 0.64, 0.2], [0.36, 0.7, 0.15], [0.66, 0.7, 0.15],
];

export function Cloud({ depth, flip, style }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    const g = c.getContext("2d");
    const { width: w, height: h } = c;
    g.clearRect(0, 0, w, h);
    PUFFS.forEach(([px, py, pr]) => {
      const x = (flip ? 1 - px : px) * w;
      const y = py * h * 0.94;
      const r = pr * w * 0.82;
      const shade = g.createRadialGradient(x - r * 0.2, y - r * 0.45, r * 0.1, x, y, r);
      shade.addColorStop(0, "#ffffff");
      shade.addColorStop(0.55, "rgba(255,255,255,0.97)");
      shade.addColorStop(0.85, "rgba(246,250,254,0.8)");
      shade.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = shade;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    });
  }, [flip]);
  return (
    <div data-cloud={depth} className="cloud" style={style} aria-hidden="true">
      <canvas ref={ref} width="640" height="400" />
    </div>
  );
}
