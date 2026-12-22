import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Letters are drawn as strokes (centre lines) and inflated into tubes, which
// gives the balloon look without shipping a 3D font. Baseline is y = 0.
const R = 0.42;
const X = R * 2;
const CAP = 1.36;
const THICK = 0.125;

const arc = (cx, cy, rx, ry, from, to, steps = 18) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
const line = (...points) =>
  points.slice(1).flatMap(([x, y], i) => {
    const [px, py] = points[i];
    return Array.from({ length: 6 }, (_, k) => [px + ((x - px) * (k + 1)) / 6, py + ((y - py) * (k + 1)) / 6]);
  });
const path = (start, ...rest) => [start, ...rest.flat()];

const GLYPHS = {
  B: {
    width: 0.86,
    strokes: [
      path([0, 0], line([0, 0], [0, CAP])),
      path([0, CAP], line([0, CAP], [0.36, CAP]), arc(0.36, CAP - 0.32, 0.33, 0.32, 80, -90), line([0.36, CAP - 0.64], [0, CAP - 0.64])),
      path([0, CAP - 0.64], line([0, CAP - 0.64], [0.44, CAP - 0.64]), arc(0.44, 0.36, 0.38, 0.36, 80, -90), line([0.44, 0], [0, 0])),
    ],
  },
  D: {
    width: 0.98,
    strokes: [
      path([0, 0], line([0, 0], [0, CAP])),
      path([0, CAP], line([0, CAP], [0.3, CAP]), arc(0.3, CAP / 2, 0.66, CAP / 2, 82, -90, 26), line([0.3, 0], [0, 0])),
    ],
  },
  i: { width: 0, strokes: [path([0, 0], line([0, 0], [0, X]))], dots: [[0, X + 0.5]] },
  t: {
    width: 0.56,
    strokes: [
      path([0.2, CAP - 0.1], line([0.2, CAP - 0.1], [0.2, 0.26]), arc(0.46, 0.26, 0.26, 0.26, 190, 285)),
      path([-0.06, X], line([-0.06, X], [0.52, X])),
    ],
  },
  a: { width: X, strokes: [path([X, X], line([X, X], [X, 0]))], rings: [[R, R]] },
  n: {
    width: 0.76,
    strokes: [
      path([0, 0], line([0, 0], [0, X])),
      path([0, 0.46], arc(0.38, 0.46, 0.38, 0.38, 180, 0), line([0.76, 0.46], [0.76, 0])),
    ],
  },
  y: {
    width: 0.76,
    strokes: [
      path([0, X], line([0, X], [0, 0.38]), arc(0.38, 0.38, 0.38, 0.38, 190, 350)),
      path([0.76, X], line([0.76, X], [0.76, -0.14]), arc(0.4, -0.14, 0.36, 0.36, -10, -135)),
    ],
  },
  r: { width: 0.5, strokes: [path([0, 0], line([0, 0], [0, X])), path([0, 0.4], arc(0.42, 0.42, 0.42, 0.42, 180, 75))] },
  g: {
    width: X,
    strokes: [path([X, X], line([X, X], [X, -0.14]), arc(R, -0.14, R, 0.38, -10, -140))],
    rings: [[R, R]],
  },
  e: { width: X, strokes: [path([0.02, R], line([0.02, R], [X, R]), arc(R, R, R, R, 8, 312, 30))] },
};

function buildGlyph({ strokes, rings = [], dots = [] }) {
  const parts = [];
  const blob = (x, y, r = THICK) => {
    const s = new THREE.SphereGeometry(r, 24, 16);
    s.translate(x, y, 0);
    parts.push(s);
  };
  strokes.forEach((points) => {
    const curve = new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, "centripetal");
    parts.push(new THREE.TubeGeometry(curve, points.length * 3, THICK, 20));
    blob(...points[0]);
    blob(...points.at(-1));
  });
  rings.forEach(([x, y]) => {
    const t = new THREE.TorusGeometry(R, THICK, 20, 56);
    t.translate(x, y, 0);
    parts.push(t);
  });
  dots.forEach(([x, y]) => blob(x, y, THICK * 1.2));
  return mergeGeometries(parts);
}

const GAP = THICK * 2 + 0.13;
const LINE = 1.9;

/** Puffy 3D letters. `layout(width, height)` returns the pixel size of one unit. */
export function createLetters(lines) {
  const group = new THREE.Group();
  const material = new THREE.MeshPhysicalMaterial({
    color: "#788c6d",
    roughness: 0.69,
    clearcoat: 0.16,
    clearcoatRoughness: 0.52,
    envMapIntensity: 0.42,
  });
  const cache = {};
  let widest = 0;
  const letters = [];
  lines.forEach((text, row) => {
    let x = THICK;
    [...text].forEach((ch) => {
      const glyph = GLYPHS[ch];
      cache[ch] ??= buildGlyph(glyph);
      const mesh = new THREE.Mesh(cache[ch], material);
      // Pivot on the letter's middle so it tumbles in place.
      const pivot = new THREE.Group();
      mesh.position.set(-glyph.width / 2, -X / 2, 0);
      pivot.add(mesh);
      group.add(pivot);
      letters.push({
        pivot,
        home: new THREE.Vector3(x + glyph.width / 2, -CAP - THICK - row * LINE + X / 2, 0),
        offset: new THREE.Vector3(0, 9, 0),
        speed: new THREE.Vector3(),
        spin: new THREE.Vector3((Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 1.4),
        spinSpeed: new THREE.Vector3(),
      });
      x += glyph.width + GAP;
    });
    widest = Math.max(widest, x - GAP + THICK);
  });
  const tall = CAP + THICK * 2 + (lines.length - 1) * LINE + 0.55;
  let unit = 1;

  function layout(width, height) {
    unit = Math.min(width / widest, height / tall);
    group.scale.setScalar(unit);
    return { width: widest * unit, height: tall * unit };
  }

  const push = new THREE.Vector3();
  /** `since` is seconds after the drop starts; `pushers` are {x, y, r, force} in the group's pixels. */
  function update(t, dt, since, pushers) {
    letters.forEach((l, i) => {
      if (since < i * 0.055) {
        l.pivot.visible = false;
        return;
      }
      l.pivot.visible = true;
      let tiltX = 0;
      let tiltY = 0;
      push.set(0, 0, 0);
      for (const p of pushers) {
        const dx = l.home.x + l.offset.x - p.x / unit;
        const dy = l.home.y + l.offset.y - p.y / unit;
        const d = Math.hypot(dx, dy) || 0.001;
        const k = Math.max(0, 1 - d / (p.r / unit));
        if (!k) continue;
        push.x += (dx / d) * k * p.force;
        push.y += (dy / d) * k * p.force;
        push.z -= k * p.force * 0.6;
        tiltY += (dx / d) * k * 0.5;
        tiltX -= (dy / d) * k * 0.5;
      }
      l.speed.addScaledVector(l.offset, -72 * dt).addScaledVector(push, dt).multiplyScalar(Math.exp(-7.5 * dt));
      l.offset.addScaledVector(l.speed, dt);
      l.spinSpeed.x += ((tiltX - l.spin.x) * 60 - l.spinSpeed.x * 7) * dt;
      l.spinSpeed.y += ((tiltY - l.spin.y) * 60 - l.spinSpeed.y * 7) * dt;
      l.spinSpeed.z += (-l.offset.x * 0.5 - l.spin.z) * 60 * dt - l.spinSpeed.z * 7 * dt;
      l.spin.addScaledVector(l.spinSpeed, dt);
      l.pivot.position.copy(l.home).add(l.offset);
      l.pivot.position.y += Math.sin(t * 1.3 + i * 0.7) * 0.018;
      l.pivot.rotation.set(l.spin.x, l.spin.y, l.spin.z);
    });
  }

  return { group, layout, update };
}
