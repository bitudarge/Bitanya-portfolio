const LIFE = 3.4;
const GAP = 9;

/** A soft white trail behind the bee, drawn on a canvas in the last section. */
export function createTrail(canvas) {
  const g = canvas.getContext("2d");
  const puff = document.createElement("canvas");
  puff.width = puff.height = 64;
  const p = puff.getContext("2d");
  const fade = p.createRadialGradient(32, 32, 0, 32, 32, 32);
  fade.addColorStop(0, "rgba(255,255,255,0.9)");
  fade.addColorStop(0.45, "rgba(255,255,255,0.42)");
  fade.addColorStop(1, "rgba(255,255,255,0)");
  p.fillStyle = fade;
  p.fillRect(0, 0, 64, 64);

  let points = [];
  let last = null;
  return {
    measure() {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      last = null;
    },
    /** `x` and `y` are where the bee is, in screen pixels. */
    update(dt, x, y) {
      const box = canvas.getBoundingClientRect();
      if (box.top > window.innerHeight) {
        points = [];
        last = null;
        return;
      }
      const to = { x: x - box.left, y: y - box.top };
      const gap = last ? Math.hypot(to.x - last.x, to.y - last.y) : 0;
      for (let d = GAP; d <= gap; d += GAP) {
        points.push({ x: last.x + ((to.x - last.x) * d) / gap, y: last.y + ((to.y - last.y) * d) / gap, age: 0 });
      }
      if (!last || gap >= GAP) last = to;
      g.clearRect(0, 0, canvas.width, canvas.height);
      points = points.filter((o) => (o.age += dt) < LIFE);
      points.forEach((o) => {
        const k = o.age / LIFE;
        const r = 9 + k * 30;
        g.globalAlpha = (1 - k) * (1 - k) * 0.5;
        g.drawImage(puff, o.x - r, o.y - r, r * 2, r * 2);
      });
      g.globalAlpha = 1;
    },
  };
}
