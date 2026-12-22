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
import { heroShape } from "./heroShape";

// A null shape means the points are hidden, scattered across the screen.
// Stage 0 is the top of the page; every later stage starts at its section.
// "live" is the hero's shape, which follows the typed line.
const STAGES = [
  { id: "home", shape: "live" },
  { id: "about", shape: "network" },
  { id: "experience", shape: null },
  { id: "projects", shape: null },
  { id: "involvement", shape: null },
  { id: "contact", shape: "envelope" },
];

const FOV = 30;
const PHONE = "(max-width: 830px)";
const FIELD_DEPTH = 120;

// How dots react to the pointer: pushed out of its way, then sprung back.
const PUSH_RADIUS = 105;
const PUSH = 5200;
const SPRING = 60;
const DAMPING = 7;
const POKE_RADIUS = 340;
const POKE = 1100;
const DRAG_SLOP = 6;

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
const lerp = (a, b, t) => a + (b - a) * t;

export function startScene(canvas) {
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "low-power" });
  } catch {
    return () => {};
  }

  const phone = window.matchMedia(PHONE).matches;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const count = phone ? 5000 : 12000;
  const shapes = buildShapes(count);

  const rand = new Float32Array(count);
  const field = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    rand[i] = Math.random();
    field.set([Math.random(), Math.random(), Math.random() * 2 - 1], i * 3);
  }

  // The hero's dots start loose and pull together into the first shape.
  shapes.live = new Float32Array(count * 3);
  for (let i = 0; i < count * 3; i++) {
    shapes.live[i] = reduced ? shapes[heroShape.name][i] : (Math.random() * 2 - 1) * (i % 3 === 2 ? 0.6 : 1.7);
  }
  const offset = new Float32Array(count * 3);
  const velocity = new Float32Array(count * 3);

  const positions = new Float32Array(count * 3);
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
  let ranges = [];

  // Each shape forms inside an empty slot its section reserves, so it
  // scrolls with the page and never covers text. Units are pixels from
  // the screen center, y up.
  function slot(id) {
    const el = document.querySelector(`[data-morph-slot="${id}"]`);
    if (!el) return { x: 0, y: 0, r: Math.min(width, height) * 0.2 };
    const box = el.getBoundingClientRect();
    return {
      x: box.left + box.width / 2 - width / 2,
      y: height / 2 - (box.top + box.height / 2),
      r: (Math.min(box.width, box.height) / 2) * 0.9,
    };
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
    material.uniforms.uSize.value = (phone ? 1.9 : 2.7) * renderer.getPixelRatio();
    parseColor(
      getComputedStyle(document.documentElement).getPropertyValue("--color-accent"),
      material.uniforms.uColor.value,
    );
    ranges = measureRanges();
  }

  let elapsed = 0;
  const fieldPoint = [0, 0, 0];
  const shapePoint = [0, 0, 0];
  const ballPoint = [0, 0, 0];

  function fieldAt(i) {
    const k = i * 3;
    const phase = rand[i] * Math.PI * 2;
    fieldPoint[0] = (field[k] - 0.5) * width + Math.sin(elapsed * 0.25 + phase) * 12;
    fieldPoint[1] = (0.5 - field[k + 1]) * height + Math.cos(elapsed * 0.2 + phase * 1.7) * 12;
    fieldPoint[2] = field[k + 2] * FIELD_DEPTH;
    return fieldPoint;
  }

  // Turns point i of a unit shape and places it in a slot.
  function placed(shape, i, at, rot, out) {
    const k = i * 3;
    const x = shape[k];
    const y = shape[k + 1];
    const z = shape[k + 2];
    const x1 = x * rot.cy + z * rot.sy;
    const z1 = -x * rot.sy + z * rot.cy;
    out[0] = at.x + x1 * at.r;
    out[1] = at.y + (y * rot.cx - z1 * rot.sx) * at.r;
    out[2] = (y * rot.sx + z1 * rot.cx) * at.r;
    return out;
  }

  // Each dot chases its place in the current hero shape at its own pace, so
  // the shape can change again at any moment without a jump.
  function chaseHeroShape(dt) {
    const target = shapes[heroShape.name];
    for (let i = 0; i < count; i++) {
      const k = reduced ? 1 : 1 - Math.exp(-dt * (2.2 + rand[i] * 4));
      for (let a = i * 3; a < i * 3 + 3; a++) shapes.live[a] += (target[a] - shapes.live[a]) * k;
    }
  }

  const pointer = { x: 0, y: 0, on: false };
  const turn = { x: 0, y: 0, vx: 0, vy: 0, held: false };

  function react(dt) {
    const damp = Math.exp(-DAMPING * dt);
    for (let i = 0; i < count; i++) {
      const k = i * 3;
      if (pointer.on) {
        const dx = positions[k] + offset[k] - pointer.x;
        const dy = positions[k + 1] + offset[k + 1] - pointer.y;
        const d = Math.hypot(dx, dy);
        if (d < PUSH_RADIUS && d > 0.01) {
          const f = ((1 - d / PUSH_RADIUS) * PUSH * dt * (0.5 + rand[i])) / d;
          velocity[k] += dx * f;
          velocity[k + 1] += dy * f;
        }
      }
      for (let a = k; a < k + 3; a++) {
        velocity[a] = (velocity[a] - offset[a] * SPRING * dt) * damp;
        offset[a] += velocity[a] * dt;
        positions[a] += offset[a];
      }
    }
  }

  function poke(x, y) {
    for (let i = 0; i < count; i++) {
      const k = i * 3;
      const dx = positions[k] - x;
      const dy = positions[k + 1] - y;
      const d = Math.hypot(dx, dy) || 1;
      const f = (Math.max(0, 1 - d / POKE_RADIUS) * POKE * (0.4 + rand[i])) / d;
      velocity[k] += dx * f;
      velocity[k + 1] += dy * f;
      velocity[k + 2] += (rand[i] - 0.5) * POKE * 0.5;
    }
  }

  function spinHero(dt) {
    if (turn.held) return;
    const settle = Math.exp(-2.5 * dt);
    turn.vx *= settle;
    turn.vy *= settle;
    // Coasts after a throw, then eases back to face the reader.
    const home = 1 - Math.exp(-1.2 * dt);
    const rest = Math.round(turn.y / (Math.PI * 2)) * Math.PI * 2;
    turn.x += turn.vx * dt - turn.x * home;
    turn.y += turn.vy * dt + (rest - turn.y) * home;
  }

  // A gentle sway, plus `spin` full turns while a shape forms.
  function rotation(spin, hero) {
    const rx = 0.2 + Math.sin(elapsed * 0.4) * 0.06 + (hero ? turn.x : 0);
    const ry = -0.35 + Math.sin(elapsed * 0.35) * 0.35 + spin * Math.PI * 2 + (hero ? turn.y : 0);
    return { cx: Math.cos(rx), sx: Math.sin(rx), cy: Math.cos(ry), sy: Math.sin(ry) };
  }

  function render(time, delta) {
    // Springs need small steps to stay stable; everything else keeps real time
    // so a slow device still sees the shape form on schedule.
    const real = Math.min(delta, 500) / 1000;
    const dt = Math.min(real, 0.04);
    if (!reduced) elapsed += real;

    let s = ranges.reduce((sum, [a, b]) => sum + clamp01((window.scrollY - a) / (b - a)), 0);
    if (reduced) s = Math.round(s);
    const stage = Math.min(Math.floor(s), STAGES.length - 1);
    const last = stage === STAGES.length - 1;
    const t = last ? 0 : smooth(s - stage);
    const from = STAGES[stage].shape;
    const to = last ? null : STAGES[stage + 1].shape;
    let solid = 0;

    if (from === "live") {
      chaseHeroShape(real);
      spinHero(dt);
    }

    if (from && to) {
      // One shape flies to the next section's slot and settles as the next.
      const a = slot(STAGES[stage].id);
      const b = slot(STAGES[stage + 1].id);
      const rotA = rotation(0, from === "live");
      const rotB = rotation(t - 1);
      const burst = Math.sin(Math.PI * t) * 0.35;
      for (let i = 0; i < count; i++) {
        const p = placed(shapes[from], i, a, rotA, shapePoint);
        const q = placed(shapes[to], i, b, rotB, ballPoint);
        const k = i * 3;
        positions[k] = lerp(p[0], q[0], t) + (field[k] - 0.5) * width * burst;
        positions[k + 1] = lerp(p[1], q[1], t) + (0.5 - field[k + 1]) * height * burst;
        positions[k + 2] = lerp(p[2], q[2], t) + field[k + 2] * FIELD_DEPTH * burst;
      }
      material.uniforms.uRadius.value = lerp(a.r, b.r, t);
      // Dimmer in flight, where dots cross behind text.
      solid = (1 - 0.85 * Math.sin(Math.PI * t)) / 3;
    } else if (from) {
      // A shape that holds, or bursts out into the field as t grows.
      const at = slot(STAGES[stage].id);
      const rot = rotation(0);
      const burst = Math.sin(Math.PI * t) * 0.5;
      for (let i = 0; i < count; i++) {
        const p = placed(shapes[from], i, at, rot, shapePoint);
        const b = placed(shapes.sphere, i, at, rot, ballPoint);
        const f = fieldAt(i);
        positions[i * 3] = lerp(p[0], f[0], t) + (b[0] - at.x) * burst;
        positions[i * 3 + 1] = lerp(p[1], f[1], t) + (b[1] - at.y) * burst;
        positions[i * 3 + 2] = lerp(p[2], f[2], t) + b[2] * burst;
      }
      material.uniforms.uRadius.value = lerp(at.r, FIELD_DEPTH, t);
      solid = (1 - t) ** 3 / 3;
    } else if (to && t > 0) {
      // The field pulls into a ball, then the ball turns into the shape.
      const at = slot(STAGES[stage + 1].id);
      const first = t < 0.5;
      const u = smooth(first ? t * 2 : t * 2 - 1);
      const rot = rotation(first ? 0 : u - 1);
      for (let i = 0; i < count; i++) {
        const b = placed(shapes.sphere, i, at, rot, ballPoint);
        const a0 = first ? fieldAt(i) : b;
        const a1 = first ? b : placed(shapes[to], i, at, rot, shapePoint);
        for (let a = 0; a < 3; a++) positions[i * 3 + a] = lerp(a0[a], a1[a], u);
      }
      material.uniforms.uRadius.value = lerp(FIELD_DEPTH, at.r, t);
      solid = t;
    } else {
      points.visible = false;
      renderer.render(scene, camera);
      return;
    }
    if (!reduced) react(dt);
    points.visible = true;
    geometry.attributes.position.needsUpdate = true;
    // Points brighten fast as they gather and fade early as they spread, since
    // spreading points cross behind text.
    material.uniforms.uOpacity.value = Math.min(1, solid * 3);

    renderer.render(scene, camera);
  }

  const toScene = (e) => [e.clientX - width / 2, height / 2 - e.clientY];

  function onPointerMove(e) {
    // A finger only pushes dots while it is on the hero shape, not while scrolling.
    if (e.pointerType !== "mouse" && !turn.held) return;
    [pointer.x, pointer.y] = toScene(e);
    pointer.on = !turn.held;
  }
  const onPointerOut = () => (pointer.on = false);

  const handle = document.querySelector('[data-morph-slot="home"]');
  let drag = null;
  let dragged = false;

  function onGrab(e) {
    drag = { x: e.clientX, y: e.clientY, time: e.timeStamp };
    dragged = false;
    handle.setPointerCapture(e.pointerId);
  }

  function onDrag(e) {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!dragged && Math.hypot(dx, dy) < DRAG_SLOP) return;
    dragged = true;
    turn.held = true;
    const dt = Math.max(8, e.timeStamp - drag.time) / 1000;
    turn.y += dx * 0.009;
    turn.x = Math.max(-1.1, Math.min(1.1, turn.x + dy * 0.006));
    turn.vy = (dx * 0.009) / dt;
    turn.vx = (dy * 0.006) / dt;
    drag = { x: e.clientX, y: e.clientY, time: e.timeStamp };
  }

  function onDrop(e) {
    if (drag && e.timeStamp - drag.time > 80) turn.vx = turn.vy = 0;
    turn.vy = Math.max(-14, Math.min(14, turn.vy));
    drag = null;
    turn.held = false;
  }

  // Runs before React's click handler; a drag must not also count as a click.
  function onClick(e) {
    if (dragged) e.stopPropagation();
    else if (!reduced) {
      // Keyboard clicks have no position; poke from the middle.
      const at = slot("home");
      poke(...(e.detail ? toScene(e) : [at.x, at.y]));
    }
    dragged = false;
  }

  const listeners = [
    [window, "pointermove", onPointerMove],
    [document.documentElement, "pointerleave", onPointerOut],
    [handle, "pointerdown", onGrab],
    [handle, "pointermove", onDrag],
    [handle, "pointerup", onDrop],
    [handle, "pointercancel", onDrop],
    [handle, "click", onClick],
  ].filter(([el]) => el);
  listeners.forEach(([el, type, fn]) => el.addEventListener(type, fn));

  resize();
  ScrollTrigger.addEventListener("refresh", resize);
  window.addEventListener("resize", resize);
  gsap.ticker.add(render);
  requestAnimationFrame(() => canvas.setAttribute("data-ready", ""));

  return () => {
    gsap.ticker.remove(render);
    listeners.forEach(([el, type, fn]) => el.removeEventListener(type, fn));
    ScrollTrigger.removeEventListener("refresh", resize);
    window.removeEventListener("resize", resize);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
  };
}
