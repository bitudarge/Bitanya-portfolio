import {
  BufferAttribute,
  BufferGeometry,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
} from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { buildShapes } from "./shapes";

const BRAIN = 0;
const BARS = 1;
const LAPTOP = 2;
const TROPHY = 3;
const ENVELOPE = 4;

// Stage 0 is the top of the page; every later stage starts at its section.
const STAGES = [
  { id: "home", shape: BRAIN },
  { id: "about", shape: BRAIN },
  { id: "experience", shape: BARS },
  { id: "projects", shape: LAPTOP },
  { id: "involvement", shape: TROPHY },
  { id: "contact", shape: ENVELOPE },
];

const FOV = 30;
const PHONE = "(max-width: 830px)";

const vertexShader = /* glsl */ `
  attribute float aRand;
  uniform float uSize;
  uniform float uRadius;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vec4 center = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.7 + 0.6 * aRand);
    float depth = clamp((mv.z - center.z) / uRadius * 0.5 + 0.5, 0.0, 1.0);
    vAlpha = 0.35 + 0.65 * depth;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.25, d) * vAlpha * uOpacity;
    gl_FragColor = vec4(uColor * a, a);
  }
`;

function parseColor(value, target) {
  const v = value.trim();
  if (v.startsWith("#")) {
    const hex = v.length === 4 ? v.replace(/\w/g, (c) => c + c).slice(1) : v.slice(1, 7);
    const n = parseInt(hex, 16);
    return target.set((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
  }
  const [r, g, b] = (v.match(/[\d.]+/g) || [0, 0, 0]).map(Number);
  return target.set(r / 255, g / 255, b / 255);
}

const smooth = (t) => t * t * (3 - 2 * t);
const clamp01 = (t) => Math.min(1, Math.max(0, t));

export function startScene(canvas) {
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "low-power" });
  } catch {
    return () => {};
  }

  const phone = window.matchMedia(PHONE).matches;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const count = phone ? 1600 : 6000;
  const shapes = buildShapes(count);

  const rand = new Float32Array(count);
  const scatter = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    rand[i] = Math.random();
    const z = Math.random() * 2 - 1;
    const a = Math.random() * Math.PI * 2;
    const r = Math.sqrt(1 - z * z) * (0.4 + Math.random() * 0.8);
    scatter.set([r * Math.cos(a), z * (0.4 + Math.random() * 0.8), r * Math.sin(a)], i * 3);
  }

  const positions = new Float32Array(shapes[BRAIN]);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("aRand", new BufferAttribute(rand, 1));

  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uColor: { value: new Vector3() },
      uOpacity: { value: 1 },
      uSize: { value: 2 },
      uRadius: { value: 1 },
    },
    transparent: true,
    premultipliedAlpha: true,
    depthTest: false,
    depthWrite: false,
  });

  const points = new Points(geometry, material);
  points.frustumCulled = false;
  const scene = new Scene();
  scene.add(points);
  const camera = new PerspectiveCamera(FOV, 1, 1, 10000);

  let width = 0;
  let height = 0;
  let anchors = [];
  let ranges = [];

  // Where the object sits for each stage, in CSS pixels.
  function measureAnchors() {
    if (phone) {
      const corner = { x: width - 16 - 42, y: height - 20 - 42, size: 84, opacity: 0.5 };
      const top = { x: width * 0.7, y: height * 0.24, size: Math.min(width * 0.55, 260), opacity: 1 };
      return STAGES.map((_, i) => (i === 0 ? top : corner));
    }
    const title = document.querySelector("#about h2");
    const about = document.getElementById("about");
    if (!title || !about) return STAGES.map(() => ({ x: width / 2, y: height / 2, size: 200, opacity: 1 }));
    const t = title.getBoundingClientRect();
    const a = about.getBoundingClientRect();
    const contentRight = a.right - parseFloat(getComputedStyle(about).paddingRight);
    const column = {
      x: t.left + t.width / 2,
      y: height * 0.58,
      size: Math.min(t.width * 0.95, height * 0.48, 380),
      opacity: 1,
    };
    const heroSize = Math.min(width * 0.3, height * 0.5, 440);
    const hero = { x: contentRight - heroSize * 0.42, y: height * 0.36, size: heroSize, opacity: 1 };
    // The page ends before the footer reaches the top, so the envelope sits
    // under the footer heading as it looks at the bottom of the page.
    const footerTitle = document.querySelector("#contact h2");
    const last = { ...column, size: Math.min(column.size, 260) };
    if (footerTitle) {
      const f = footerTitle.getBoundingClientRect();
      const bottom = f.bottom + window.scrollY - ScrollTrigger.maxScroll(window);
      last.y = Math.min(bottom + 24 + last.size / 2, height - last.size / 2 - 72);
    }
    return STAGES.map((_, i) => (i === 0 ? hero : i === STAGES.length - 1 ? last : column));
  }

  // Each stage's change runs while its section's top moves from 85% to 35%
  // of the screen. Measured from the pin spacer so a pinned section reads true.
  function measureRanges() {
    const max = ScrollTrigger.maxScroll(window);
    return STAGES.slice(1).map(({ id }) => {
      const el = document.getElementById(id);
      if (!el) return [Infinity, Infinity];
      const box = el.parentElement?.classList.contains("pin-spacer") ? el.parentElement : el;
      const top = box.getBoundingClientRect().top + window.scrollY;
      const start = Math.min(top - height * 0.85, max - 1);
      return [start, Math.max(start + 1, Math.min(top - height * 0.35, max))];
    });
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, phone ? 1.5 : 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.set(0, 0, height / 2 / Math.tan((FOV * Math.PI) / 360));
    camera.far = camera.position.z * 3;
    camera.updateProjectionMatrix();
    material.uniforms.uSize.value = (phone ? 1.7 : 2.2) * renderer.getPixelRatio();
    anchors = measureAnchors();
    ranges = measureRanges();
    lastKey = "";
  }

  let lastKey = "";
  function writePositions(stage, t) {
    const key = stage + ":" + t.toFixed(4);
    if (key === lastKey) return;
    lastKey = key;
    const from = shapes[STAGES[stage].shape];
    const next = STAGES[Math.min(stage + 1, STAGES.length - 1)].shape;
    const to = shapes[next];
    if (from === to || t === 0) {
      positions.set(from);
    } else {
      // Points burst outward mid-change, then settle into the next shape.
      const burst = Math.sin(Math.PI * t) * 0.55;
      for (let i = 0; i < positions.length; i++) {
        positions[i] = from[i] + (to[i] - from[i]) * t + scatter[i] * burst;
      }
    }
    geometry.attributes.position.needsUpdate = true;
  }

  let frame = 0;
  let elapsed = 0;
  const color = material.uniforms.uColor.value;

  function render(time, delta) {
    if (frame++ % 12 === 0) {
      parseColor(getComputedStyle(document.documentElement).getPropertyValue("--color-accent"), color);
    }
    if (!reduced) elapsed += delta / 1000;

    const y = window.scrollY;
    let s = ranges.reduce((sum, [a, b]) => sum + clamp01((y - a) / (b - a)), 0);
    if (reduced) s = Math.round(s);
    const stage = Math.min(Math.floor(s), STAGES.length - 1);
    const t = stage === STAGES.length - 1 ? 0 : smooth(s - stage);

    const a = anchors[stage];
    const b = anchors[Math.min(stage + 1, STAGES.length - 1)];
    const x = a.x + (b.x - a.x) * t;
    const yy = a.y + (b.y - a.y) * t;
    const radius = (a.size + (b.size - a.size) * t) / 2;

    writePositions(stage, t);
    points.position.set(x - width / 2, height / 2 - yy, 0);
    points.scale.setScalar(radius);
    // A gentle sway, plus one full turn during each change so every shape
    // settles facing the same way.
    const turn = stage === STAGES.length - 1 || STAGES[stage].shape === STAGES[stage + 1].shape ? 0 : t;
    points.rotation.set(
      0.2 + Math.sin(elapsed * 0.4) * 0.06,
      -0.45 + Math.sin(elapsed * 0.35) * 0.4 + (stage + turn) * Math.PI * 2,
      0,
    );
    material.uniforms.uRadius.value = radius;
    material.uniforms.uOpacity.value = a.opacity + (b.opacity - a.opacity) * t;

    renderer.render(scene, camera);
  }

  resize();
  ScrollTrigger.addEventListener("refresh", resize);
  window.addEventListener("resize", resize);
  gsap.ticker.add(render);
  requestAnimationFrame(() => canvas.setAttribute("data-ready", ""));

  return () => {
    gsap.ticker.remove(render);
    ScrollTrigger.removeEventListener("refresh", resize);
    window.removeEventListener("resize", resize);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
  };
}
