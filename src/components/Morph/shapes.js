// Each shape is n points sampled from simple solids built in code, centered
// and scaled to fit a unit sphere. Every shape has the same point count, so
// point i in one shape can travel to point i in the next.

function random(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function unitVector(rnd) {
  const z = rnd() * 2 - 1;
  const a = rnd() * Math.PI * 2;
  const r = Math.sqrt(1 - z * z);
  return [r * Math.cos(a), z, r * Math.sin(a)];
}

function box(cx, cy, cz, sx, sy, sz) {
  const faces = [
    [sy * sz, 0],
    [sx * sz, 1],
    [sx * sy, 2],
  ];
  const total = faces.reduce((s, f) => s + f[0], 0);
  return {
    area: 2 * total,
    sample(rnd) {
      let pick = rnd() * total;
      const axis = faces.find((f) => (pick -= f[0]) <= 0)?.[1] ?? 2;
      const p = [(rnd() - 0.5) * sx, (rnd() - 0.5) * sy, (rnd() - 0.5) * sz];
      p[axis] = (rnd() < 0.5 ? -0.5 : 0.5) * [sx, sy, sz][axis];
      return [cx + p[0], cy + p[1], cz + p[2]];
    },
  };
}

function line(points, jitter = 0.012) {
  const segs = [];
  let length = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    segs.push([a, b, l]);
    length += l;
  }
  return {
    length,
    sample(rnd) {
      let pick = rnd() * length;
      const [a, b, l] = segs.find((s) => (pick -= s[2]) <= 0) ?? segs[segs.length - 1];
      const t = 1 + pick / l;
      const j = () => (rnd() - 0.5) * jitter;
      return [a[0] + (b[0] - a[0]) * t + j(), a[1] + (b[1] - a[1]) * t + j(), a[2] + (b[2] - a[2]) * t + j()];
    },
  };
}

function fill(parts, n, rnd) {
  const total = parts.reduce((s, p) => s + p.weight, 0);
  const out = new Float32Array(n * 3);
  let i = 0;
  parts.forEach((part, k) => {
    const count = k === parts.length - 1 ? n - i : Math.round((part.weight / total) * n);
    for (let c = 0; c < count && i < n; c++, i++) out.set(part.sample(rnd), i * 3);
  });
  return normalize(out);
}

function normalize(points) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < points.length; i += 3) {
    for (let a = 0; a < 3; a++) {
      min[a] = Math.min(min[a], points[i + a]);
      max[a] = Math.max(max[a], points[i + a]);
    }
  }
  const center = min.map((m, a) => (m + max[a]) / 2);
  let radius = 0;
  for (let i = 0; i < points.length; i += 3) {
    for (let a = 0; a < 3; a++) points[i + a] -= center[a];
    radius = Math.max(radius, Math.hypot(points[i], points[i + 1], points[i + 2]));
  }
  for (let i = 0; i < points.length; i++) points[i] /= radius;
  return points;
}

function brain(n, rnd) {
  const hemisphere = (side) => ({
    weight: 0.42,
    sample() {
      const u = unitVector(rnd);
      u[0] = Math.abs(u[0]) * side;
      // Folds: a ripple on the surface so it reads as a brain, not an egg.
      const fold = 1 + 0.07 * Math.sin(10 * u[1] + 3 * Math.sin(7 * u[2])) * Math.sin(9 * u[2] + 4 * u[0]);
      let y = u[1] * 0.62 * fold;
      if (y < -0.28) y = -0.28 + (y + 0.28) * 0.35;
      return [u[0] * 0.55 * fold + side * 0.05, y, u[2] * 0.85 * fold];
    },
  });
  const cerebellum = {
    weight: 0.1,
    sample() {
      const u = unitVector(rnd);
      const r = 1 + 0.05 * Math.sin(28 * u[1]);
      return [u[0] * 0.42 * r, -0.42 + u[1] * 0.2 * r, -0.52 + u[2] * 0.26 * r];
    },
  };
  const stem = {
    weight: 0.06,
    sample() {
      const t = rnd();
      const a = rnd() * Math.PI * 2;
      return [Math.cos(a) * 0.11, -0.4 - t * 0.5, -0.22 - t * 0.12 + Math.sin(a) * 0.11];
    },
  };
  // Built front-to-back along z; turned so it shows its side profile.
  return fill([hemisphere(-1), hemisphere(1), cerebellum, stem], n, rnd).map((v, i, a) =>
    i % 3 === 0 ? a[i + 2] : i % 3 === 2 ? -a[i - 2] : v,
  );
}

function barChart(n, rnd) {
  const heights = [0.45, 0.75, 0.6, 1.05, 1.5];
  const base = -0.75;
  const bars = heights.map((h, i) => box(-0.76 + i * 0.38, base + h / 2, 0, 0.26, h, 0.26));
  const axis = line([
    [-1.0, 0.85, 0],
    [-1.0, base, 0],
    [1.0, base, 0],
  ]);
  return fill(
    [...bars.map((b) => ({ weight: b.area, sample: b.sample })), { weight: axis.length * 0.12, sample: axis.sample }],
    n,
    rnd,
  );
}

function laptop(n, rnd) {
  const base = box(0, -0.35, 0.1, 1.7, 0.06, 1.1);
  const screen = box(0, 0.55, 0, 1.7, 1.1, 0.04);
  const tilt = (15 * Math.PI) / 180;
  const hinge = [0, -0.32, -0.45];
  const screenSample = () => {
    const [x, y, z] = screen.sample(rnd);
    return [x, hinge[1] + y * Math.cos(tilt) - z * Math.sin(tilt), hinge[2] - y * Math.sin(tilt) + z * Math.cos(tilt)];
  };
  const keys = {
    sample() {
      const x = Math.round((rnd() - 0.5) * 14) / 10;
      const z = -0.32 + Math.round(rnd() * 5) / 10;
      return [x + (rnd() - 0.5) * 0.05, -0.31, z + (rnd() - 0.5) * 0.05];
    },
  };
  return fill(
    [
      { weight: 0.38, sample: base.sample },
      { weight: 0.47, sample: screenSample },
      { weight: 0.15, sample: keys.sample },
    ],
    n,
    rnd,
  );
}

function trophy(n, rnd) {
  const profile = (y) => {
    if (y > 0.1) {
      const t = (0.85 - y) / 0.75;
      return 0.12 + 0.48 * Math.sqrt(Math.max(0, 1 - t * t));
    }
    return 0.08 + 0.06 * Math.exp(-((y + 0.15) ** 2) / 0.004);
  };
  const body = {
    sample() {
      for (;;) {
        const y = -0.45 + rnd() * 1.3;
        const r = profile(y);
        if (rnd() * 0.6 < r) {
          const a = rnd() * Math.PI * 2;
          return [Math.cos(a) * r, y, Math.sin(a) * r];
        }
      }
    },
  };
  const handle = (side) => ({
    sample() {
      const a = (rnd() - 0.5) * Math.PI * 1.1;
      const tube = rnd() * Math.PI * 2;
      const R = 0.2;
      const r = 0.03;
      const cx = side * (0.56 + Math.cos(a) * (R + r * Math.cos(tube)));
      return [cx, 0.5 + Math.sin(a) * (R + r * Math.cos(tube)), r * Math.sin(tube)];
    },
  });
  const plinth = box(0, -0.6, 0, 0.75, 0.3, 0.75);
  const step = box(0, -0.42, 0, 0.45, 0.06, 0.45);
  return fill(
    [
      { weight: 0.55, sample: body.sample },
      { weight: 0.07, sample: handle(-1).sample },
      { weight: 0.07, sample: handle(1).sample },
      { weight: 0.25, sample: plinth.sample },
      { weight: 0.06, sample: step.sample },
    ],
    n,
    rnd,
  );
}

function envelope(n, rnd) {
  const w = 0.9;
  const h = 0.575;
  const front = 0.03;
  const body = box(0, 0, 0, w * 2, h * 2, 0.05);
  const flap = line([
    [-w, h, front],
    [0, -0.08, front],
    [w, h, front],
  ]);
  const folds = line([
    [-w, -h, front],
    [-0.22, 0.12, front],
  ]);
  const folds2 = line([
    [w, -h, front],
    [0.22, 0.12, front],
  ]);
  const tip = Math.cos(-0.3);
  const lean = Math.sin(-0.3);
  const rotate = (p) => [p[0], p[1] * tip - p[2] * lean, p[1] * lean + p[2] * tip];
  return fill(
    [
      { weight: 0.68, sample: () => rotate(body.sample(rnd)) },
      { weight: 0.2, sample: () => rotate(flap.sample(rnd)) },
      { weight: 0.06, sample: () => rotate(folds.sample(rnd)) },
      { weight: 0.06, sample: () => rotate(folds2.sample(rnd)) },
    ],
    n,
    rnd,
  );
}

export function buildShapes(n) {
  return [brain, barChart, laptop, trophy, envelope].map((make, i) => make(n, random(7 + i)));
}
