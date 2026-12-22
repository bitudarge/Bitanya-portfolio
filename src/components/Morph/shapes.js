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

function sphere(n, rnd) {
  const shell = { sample: () => unitVector(rnd).map((v) => v * (0.85 + rnd() * 0.15)) };
  return fill([{ weight: 1, sample: shell.sample }], n, rnd);
}

// A small neural network: layers of nodes joined by dotted lines.
function network(n, rnd) {
  const layers = [4, 6, 6, 2];
  const nodes = layers.map((count, l) =>
    Array.from({ length: count }, (_, k) => [-0.9 + l * 0.6, ((count - 1) / 2 - k) * 0.3, 0]),
  );
  const node = ([cx, cy, cz]) => ({
    weight: 1,
    sample() {
      const u = unitVector(rnd);
      const r = 0.075 * Math.cbrt(rnd());
      return [cx + u[0] * r, cy + u[1] * r, cz + u[2] * r];
    },
  });
  const edges = [];
  for (let l = 1; l < nodes.length; l++) {
    for (const a of nodes[l - 1]) for (const b of nodes[l]) edges.push(line([a, b], 0.008));
  }
  const nodeParts = nodes.flat().map(node);
  const nodeWeight = 0.45 / nodeParts.length;
  const edgeLength = edges.reduce((sum, e) => sum + e.length, 0);
  return fill(
    [
      ...nodeParts.map((p) => ({ weight: nodeWeight, sample: p.sample })),
      ...edges.map((e) => ({ weight: (0.55 * e.length) / edgeLength, sample: e.sample })),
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
  return { sphere: sphere(n, random(7)), network: network(n, random(8)), envelope: envelope(n, random(9)) };
}
