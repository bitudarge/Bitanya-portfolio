import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { createBee } from "./bee.js";
import { createSparkles } from "./sparkle.js";
import { createTrail } from "./trail.js";

const FOV = 30;
const BEE_UNITS = 2.6;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v) => v * v * (3 - 2 * v);

/**
 * The bee's layer: one transparent canvas over the page where a world unit is a
 * CSS pixel at z = 0, so she lines up with the DOM.
 */
export function createStage({ host, root, lite }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  let sharpness = Math.min(window.devicePixelRatio, lite ? 1.75 : 1.5);
  renderer.setPixelRatio(sharpness);
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  scene.environment = environment;
  scene.environmentIntensity = 0.42;
  scene.add(new THREE.HemisphereLight("#ffffff", "#cfe3f5", 0.75));
  const sun = new THREE.DirectionalLight("#fff3e0", 1.15);
  sun.position.set(-3, 6, 7);
  scene.add(sun);
  const camera = new THREE.PerspectiveCamera(FOV, 1, 40, 9000);

  const bee = createBee({ lite });
  bee.group.rotation.order = "YXZ";
  scene.add(bee.group);

  const sparkles = createSparkles();
  scene.add(sparkles.points);
  const trail = createTrail(root.querySelector("[data-trail]"));

  let W = 1;
  let H = 1;
  let camZ = 1;
  let perches = [];

  function measure(m) {
    W = m.W;
    H = m.H;
    camZ = H / 2 / Math.tan((FOV * Math.PI) / 360);
    camera.aspect = W / H;
    camera.position.set(W / 2, -H / 2, camZ);
    camera.updateProjectionMatrix();
    renderer.setSize(W, H);

    trail.measure();
    perches = [...root.querySelectorAll("[data-perch]")];
  }

  const pointer = { x: -9999, y: -9999, clear: null, perch: null, seen: false };
  const onMove = (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.clear = e.target.closest?.("a, [data-clear]");
    pointer.perch = e.target.closest?.("[data-host]")?.querySelector("[data-perch]");
    pointer.seen = e.pointerType !== "touch";
    const near = pointer.seen && Math.hypot(pointer.x - pos.x, pointer.y + pos.y) < size * 0.45;
    document.documentElement.toggleAttribute("data-over-bee", near);
  };
  const onDown = (e) => {
    if (e.target.closest?.("a, button, dialog")) return;
    if (Math.hypot(e.clientX - pos.x, e.clientY + pos.y) > size * 0.5) return;
    roll = 1;
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onDown);

  const pos = new THREE.Vector3();
  const vel = new THREE.Vector3();
  const target = new THREE.Vector3();
  const beeSpace = new THREE.Vector3();
  let size = 110;
  let yaw = 0;
  let roll = 0;
  let placed = false;

  /** Where the bee should be: the clouds, the flight path, or the nearest perch. */
  function choosePerch(t, s) {
    const small = W < 700 ? 0.74 : 1;
    if (s.crossing > 0.12 && s.crossing < 0.88) {
      const k = s.crossing;
      return {
        x: W * (0.5 + Math.sin(k * 7) * 0.2),
        y: H * (0.5 + Math.cos(k * 9) * 0.12),
        size: 120 * small,
        yaw: Math.cos(k * 7) * 0.8 * s.heading,
      };
    }
    if (s.route) return { x: s.route.x, y: s.route.y - 6, size: 84 * small, yaw: 0.95 * s.heading, exact: true, spark: 0.75 + s.glow * 0.6 };
    let best = null;
    let score = Infinity;
    for (const el of perches) {
      const r = el.getBoundingClientRect();
      // She comes to the card under the mouse, if its perch is on screen.
      const picked = el === pointer.perch && pointer.seen && r.top > 60 && r.top < H;
      const away = picked ? -1 : Math.hypot((r.left - W / 2) / W, (r.top - H / 2) / H);
      if (away >= score) continue;
      score = away;
      best = { el, x: r.left, y: r.top };
    }
    const { size: px, yaw: turn = 0, sweep = 0, spark = 0 } = best.el.dataset;
    best.spark = Number(spark);
    best.size = Number(px) * small;
    best.yaw = Number(turn);
    const chasing = "chase" in best.el.dataset && s.pointer.active;
    if (sweep && !chasing) {
      best.x += Math.sin(t * 0.5) * W * sweep * (small < 1 ? 1.3 : 1);
      best.y += Math.cos(t) * 12;
      best.yaw = Math.cos(t * 0.5) * 0.85;
    }
    if (chasing) {
      const { x, y, touch } = s.pointer;
      const clear = !touch && pointer.clear?.getBoundingClientRect();
      best.x = x;
      best.y = Math.max(H * 0.2, clear ? clear.top - best.size * 0.45 : y - (touch ? 80 : 46));
      best.exact = true;
    } else if ("chase" in best.el.dataset && !sweep) {
      best.x += Math.sin(t * 0.62) * W * 0.36;
      best.y += Math.sin(t * 1.24) * H * 0.08;
      best.exact = true;
    }
    return best;
  }

  function updateBee(t, dt, s) {
    const perch = choosePerch(t, s);
    target.set(perch.x, -perch.y, 0);
    if (pointer.seen && !perch.exact) {
      target.x += clamp((pointer.x - perch.x) * 0.1, -50, 50);
      target.y += clamp((-pointer.y + perch.y) * 0.1, -36, 36);
    }
    if (!placed) pos.set(-160, -H * 0.62, 0);
    placed = true;
    target.y += Math.sin(t * 2.1) * 6;
    vel.x += ((target.x - pos.x) * 18 - vel.x * 6.6) * dt;
    vel.y += ((target.y - pos.y) * 18 - vel.y * 6.6) * dt;
    pos.addScaledVector(vel, dt);
    size += (perch.size - size) * Math.min(1, dt * 4);

    const pace = Math.hypot(vel.x, vel.y);
    const turn = clamp(vel.x * 0.0021, -1.15, 1.15);
    yaw += (turn + perch.yaw * (1 - Math.min(1, Math.abs(turn) * 1.4)) - yaw) * Math.min(1, dt * 7);
    roll = Math.max(0, roll - dt * 1.35);

    // Sits in front of everything; the offset undoes the perspective shift.
    const z = 420;
    const k = (camZ - z) / camZ;
    bee.group.position.set(W / 2 + (pos.x - W / 2) * k, -H / 2 + (pos.y + H / 2) * k, z);
    bee.group.scale.setScalar((size / BEE_UNITS) * k);
    bee.group.rotation.set(
      clamp(-vel.y * 0.0007, -0.45, 0.45) + Math.min(0.22, pace * 0.0003) + 0.06,
      yaw,
      -turn * 0.28 + smooth(roll) * Math.PI * 2
    );
    beeSpace.set((vel.x / 800) * Math.cos(yaw), clamp(vel.y / 800, -1.2, 1.2), (vel.x / 800) * Math.sin(yaw));
    beeSpace.clampLength(0, 1.4);
    const lookX = pointer.seen ? clamp((pointer.x - pos.x) / 420, -1, 1) : Math.sin(t * 0.7) * 0.5;
    const lookY = pointer.seen ? clamp((-pointer.y - pos.y) / 320, -1, 1) : Math.sin(t * 0.5) * 0.25;
    bee.update(t, dt, { lookX, lookY, velocity: beeSpace });
    s.bee = { x: pos.x, y: -pos.y };
    sparkles.update(t, dt, {
      x: pos.x,
      y: size * 0.12 - pos.y,
      offset: s.offset,
      strength: s.gate > 0.3 ? 0 : perch.spark ?? 0,
      sharpness,
    });
  }

  // Slow machines trade sharpness for smoothness a step at a time. A step that
  // does not speed things up means the browser caps the rate, so it is undone.
  const rate = { frames: 0, total: 0, before: 0, last: 0, settled: false };
  function setSharpness(value) {
    sharpness = value;
    renderer.setPixelRatio(value);
  }
  function adapt(now) {
    const gap = now - rate.last;
    rate.last = now;
    if (rate.settled || gap > 200) return;
    rate.total += gap;
    if (++rate.frames < 70) return;
    const average = rate.total / rate.frames;
    rate.frames = rate.total = 0;
    if (rate.before && average > rate.before * 0.9) {
      setSharpness(sharpness + 0.25);
      rate.settled = true;
    } else if (average > 21 && sharpness > 1) {
      rate.before = average;
      setSharpness(sharpness - 0.25);
    } else rate.settled = true;
  }

  /** Compiles and uploads everything early, so first appearances don't stutter. */
  async function warm() {
    const shown = new Map();
    const reveal = () =>
      scene.traverse((o) => {
        shown.set(o, [o.visible, o.frustumCulled]);
        o.visible = true;
        o.frustumCulled = false;
      });
    const restore = () => shown.forEach(([visible, culled], o) => Object.assign(o, { visible, frustumCulled: culled }));
    reveal();
    const ready = renderer.compileAsync(scene, camera);
    restore();
    await ready;
    // Drawn into one pixel of the real canvas (another target would compile
    // different programs), then painted over before the browser shows it.
    reveal();
    renderer.setViewport(0, 0, 1, 1);
    renderer.render(scene, camera);
    renderer.setViewport(0, 0, W, H);
    restore();
    renderer.render(scene, camera);
  }

  function update(now, dt, s) {
    adapt(now);
    updateBee(now / 1000, dt, s);
    trail.update(dt, s.bee.x, s.bee.y + size * 0.1);
    renderer.render(scene, camera);
  }

  return {
    measure,
    update,
    warm,
    destroy() {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeAttribute("data-over-bee");
      sparkles.destroy();
      environment.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
