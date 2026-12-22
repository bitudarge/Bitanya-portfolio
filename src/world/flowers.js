import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Head radius is 1 for every kind; callers scale to pixels.
const KINDS = {
  daisy: { petals: 13, layers: 1, width: 0.2, cup: 0.12, tip: "#ffffff", base: "#fff3cf", heart: "#ffc94a", heartSize: 0.3 },
  cosmos: { petals: 8, layers: 1, width: 0.36, cup: 0.18, tip: "#ffc4d1", base: "#ff9fb4", heart: "#ffd35c", heartSize: 0.2 },
  bluebell: { petals: 5, layers: 1, width: 0.52, cup: 0.22, tip: "#bfe0f8", base: "#ffffff", heart: "#ffd86b", heartSize: 0.17 },
  butter: { petals: 7, layers: 2, width: 0.42, cup: 0.34, tip: "#fff0a8", base: "#ffd968", heart: "#f4b13a", heartSize: 0.2 },
};

export const FLOWER_KINDS = Object.keys(KINDS);

function paint(geometry, colorAt) {
  const p = geometry.getAttribute("position");
  const colors = new Float32Array(p.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    colorAt(c, i, p);
    c.toArray(colors, i * 3);
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geometry;
}

function petal({ width, cup, tip, base }, size, detail) {
  const geo = new THREE.PlaneGeometry(1, 1, detail, detail * 2);
  const p = geo.getAttribute("position");
  const along = [];
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) * 2;
    const v = p.getY(i) + 0.5;
    along.push(v);
    const half = width * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + v * 0.9)), 0.62) * (0.55 + v * 0.6);
    const notch = Math.pow(v, 6) * (0.05 * Math.cos(u * Math.PI * 1.5));
    p.setXYZ(
      i,
      u * half * size,
      (0.12 + v * 0.88 + notch) * size,
      (Math.sin(v * 2.1) * cup + u * u * cup * 0.42 - v * v * cup * 0.75) * size
    );
  }
  geo.computeVertexNormals();
  const tipColor = new THREE.Color(tip);
  const baseColor = new THREE.Color(base);
  return paint(geo, (c, i) => c.copy(baseColor).lerp(tipColor, Math.min(1, along[i] * 1.7)));
}

const headCache = new Map();

export function flowerHead(kind, detail = 8) {
  const key = kind + detail;
  if (headCache.has(key)) return headCache.get(key);
  const k = KINDS[kind];
  const parts = [];
  for (let layer = 0; layer < k.layers; layer++) {
    for (let i = 0; i < k.petals; i++) {
      const g = petal(k, 1 - layer * 0.3, detail);
      g.rotateX(0.1 + layer * 0.35);
      g.rotateZ(((i + layer * 0.5) / k.petals) * Math.PI * 2 + Math.sin(i * 7.3) * 0.05);
      g.translate(0, 0, (i % 2) * 0.02 + layer * 0.05);
      parts.push(g);
    }
  }
  const heartColor = new THREE.Color(k.heart);
  const deep = heartColor.clone().multiplyScalar(0.78);
  const dome = new THREE.SphereGeometry(k.heartSize, detail * 3, detail * 2);
  dome.scale(1, 1, 0.6);
  dome.translate(0, 0, 0.1);
  parts.push(paint(dome, (c) => c.copy(deep)));
  if (detail > 4) {
    const seeds = 70;
    for (let i = 0; i < seeds; i++) {
      const r = Math.sqrt((i + 0.5) / seeds);
      const a = i * 2.39996;
      const s = new THREE.IcosahedronGeometry(k.heartSize * 0.115, 1);
      s.deleteAttribute("uv");
      s.translate(
        Math.cos(a) * r * k.heartSize * 0.96,
        Math.sin(a) * r * k.heartSize * 0.96,
        0.1 + Math.sqrt(Math.max(0, 1 - r * r * 0.92)) * k.heartSize * 0.6
      );
      parts.push(paint(s, (c) => c.copy(heartColor)));
    }
  }
  const merged = mergeGeometries(
    parts.map((g) => {
      const flat = g.index ? g.toNonIndexed() : g;
      flat.deleteAttribute("uv");
      return flat;
    })
  );
  headCache.set(key, merged);
  return merged;
}

export const petalMaterial = () =>
  new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide, envMapIntensity: 0.55 });

const stemMaterial = new THREE.MeshStandardMaterial({ color: "#8fc79a", roughness: 0.8, side: THREE.DoubleSide, envMapIntensity: 0.5 });

/** A flower whose group origin is the foot of the stem. Sizes are in pixels. */
export function createFlower({ kind, size, height, lean = 0, tilt = 0.35 }) {
  const group = new THREE.Group();
  const top = new THREE.Vector3(lean, height, 0);
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(lean * 0.1, height * 0.5, 0),
    top,
  ]);
  const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, size * 0.045, 8), stemMaterial);
  const leafGeo = petal({ width: 0.2, cup: 0.3, tip: "#8fc79a", base: "#8fc79a" }, size * 0.95, 6);
  const leaves = [-1, 1].map((side) => {
    const leaf = new THREE.Mesh(leafGeo, stemMaterial);
    curve.getPoint(side < 0 ? 0.28 : 0.45, leaf.position);
    leaf.rotation.z = -side * 0.95;
    return leaf;
  });
  const head = new THREE.Mesh(flowerHead(kind), petalMaterial());
  head.position.copy(top);
  head.scale.setScalar(size);
  head.rotation.set(-tilt, 0, lean * 0.002);
  group.add(stem, ...leaves, head);
  return { group, head, size, seed: Math.random() * 10, kick: 0, spin: 0, bloom: 0 };
}
