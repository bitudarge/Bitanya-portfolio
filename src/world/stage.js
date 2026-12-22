import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { createBee } from "./bee.js";
import { createFlower, flowerHead, petalMaterial, FLOWER_KINDS } from "./flowers.js";
import { createLetters } from "./letters.js";

const FOV = 30;
const BEE_UNITS = 2.6;
const BEE_SCALE = 0.7;
const GOLDEN = 2.39996;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v) => v * v * (3 - 2 * v);

const seeded = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

/**
 * The 3D layer: one transparent canvas over the page where a world unit is a
 * CSS pixel at z = 0, so models line up with the DOM they belong to.
 */
export function createStage({ host, root, lite, onOpen }) {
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
  scene.add(new THREE.HemisphereLight("#fffdf7", "#d4dac5", 0.68));
  const sun = new THREE.DirectionalLight("#fff3e0", 1.15);
  sun.position.set(-3, 6, 7);
  scene.add(sun);
  const camera = new THREE.PerspectiveCamera(FOV, 1, 40, 9000);

  const side = new THREE.Group();
  const down = new THREE.Group();
  scene.add(side, down);

  const letters = createLetters(["Bitanya", "Darge"]);
  side.add(letters.group);

  const bee = createBee({ lite });
  bee.group.rotation.order = "YXZ";
  scene.add(bee.group);

  const giant = new THREE.Mesh(flowerHead("daisy", 12), petalMaterial());
  giant.material.transparent = true;
  side.add(giant);

  // One small flower per club member.
  const MEMBERS = 140;
  const perKind = MEMBERS / FLOWER_KINDS.length;
  const memberMeshes = FLOWER_KINDS.map((kind) => {
    const mesh = new THREE.InstancedMesh(flowerHead(kind, 4), petalMaterial(), perKind);
    mesh.frustumCulled = false;
    side.add(mesh);
    return mesh;
  });
  const members = Array.from({ length: MEMBERS }, (_, i) => ({
    r: Math.sqrt((i + 0.5) / MEMBERS),
    a: i * GOLDEN,
    size: 0,
    push: 0,
  }));

  const POLLEN = 90;
  const pollen = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(1, 1),
    new THREE.MeshBasicMaterial({ color: "#be9d56" }),
    POLLEN
  );
  pollen.frustumCulled = false;
  scene.add(pollen);
  const grains = Array.from({ length: POLLEN }, () => ({ life: 0, max: 1, p: new THREE.Vector3(), v: new THREE.Vector3(), size: 3 }));
  let nextGrain = 0;
  function puff(count, x, y, force) {
    for (let i = 0; i < count; i++) {
      const g = grains[nextGrain++ % POLLEN];
      const a = Math.random() * Math.PI * 2;
      const s = force * (0.3 + Math.random() * 0.7);
      g.p.set(x, y, 90);
      g.v.set(Math.cos(a) * s, Math.sin(a) * s + force * 0.25, (Math.random() - 0.5) * s);
      g.max = g.life = 0.7 + Math.random() * 0.8;
      g.size = 1.4 + Math.random() * 1.9;
    }
  }

  let W = 1;
  let H = 1;
  let camZ = 1;
  let flowers = [];
  let slot = { x: 0, y: 0, w: 1, h: 1 };
  let field = { x: 0, y: 0, r: 1 };
  let bloomAt = { x: 0, y: 0, size: 1 };
  let perches = [];
  let override = null;

  const inTrack = (el, track) => {
    const a = el.getBoundingClientRect();
    const b = track.getBoundingClientRect();
    return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height };
  };

  function plant() {
    flowers.forEach(({ f }) => {
      f.group.removeFromParent();
      f.group.children.forEach((c) => c !== f.head && c.geometry.dispose());
      f.head.material.dispose();
    });
    flowers = [];
    const small = W < 700;
    const rand = seeded(71);
    const track = root.querySelector("[data-track]");
    const trackEnd = inTrack(root.querySelector("[data-bloom]"), track).x - (small ? 0 : W * 0.05);
    const add = (parent, x, floor, scale) => {
      const size = (small ? 10 : 17) * (0.75 + rand() * 0.75) * scale;
      const height = (small ? 25 : 42) * (0.65 + rand() * 1.25) * scale;
      const f = createFlower({
        kind: FLOWER_KINDS[Math.floor(rand() * FLOWER_KINDS.length)],
        size,
        height: height + size,
        lean: (rand() - 0.5) * size,
        tilt: 0.25 + rand() * 0.35,
      });
      f.group.position.set(x, floor, (rand() - 0.5) * 60);
      f.head.rotation.y = (rand() - 0.5) * 0.7;
      parent.add(f.group);
      flowers.push({ f, down: parent === down, kick: 0, speed: 0, bloom: 0 });
    };
    // Planted in loose bunches rather than an even row.
    const step = small ? 64 : 105;
    for (let x = step; x < trackEnd; x += step * (0.7 + rand() * 0.8)) {
      if (Math.sin(x / (small ? 165 : 315)) + rand() * 0.4 < 0.5) continue;
      add(side, x, -H, 1);
    }
    const contact = root.querySelector("#contact");
    const foot = -(contact.offsetTop + contact.offsetHeight);
    for (let x = step * 0.65; x < W; x += step * (0.9 + rand() * 0.8)) {
      if (x > W * 0.24 && x < W * 0.78) continue;
      add(down, x, foot, small ? 1.05 : 1.2);
    }
  }

  let planted = "";
  function measure(m) {
    W = m.W;
    H = m.H;
    camZ = H / 2 / Math.tan((FOV * Math.PI) / 360);
    camera.aspect = W / H;
    camera.position.set(W / 2, -H / 2, camZ);
    camera.updateProjectionMatrix();
    renderer.setSize(W, H);

    const track = root.querySelector("[data-track]");
    slot = inTrack(root.querySelector("[data-name]"), track);
    const fit = letters.layout(slot.w, slot.h);
    letters.group.position.set(slot.x, -(slot.y + (slot.h - fit.height) / 2), 0);

    const f = inTrack(root.querySelector("[data-members]"), track);
    field = { x: f.x + f.w / 2, y: f.y + f.h / 2, r: Math.min(f.w, f.h) / 2 };
    const b = inTrack(root.querySelector("[data-bloom]"), track);
    bloomAt = { x: b.x + b.w / 2, y: b.y + b.h / 2, size: Math.min(b.w, b.h) / 2 };
    perches = [...root.querySelectorAll("[data-perch]")];

    const key = `${W}x${H}x${m.page}`;
    if (key !== planted) plant();
    planted = key;
  }

  const pointer = { x: -9999, y: -9999, nx: 0, ny: 0, seen: false };
  const onMove = (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.nx = (e.clientX / W) * 2 - 1;
    pointer.ny = 1 - (e.clientY / H) * 2;
    pointer.seen = e.pointerType !== "touch";
    const near = pointer.seen && Math.hypot(pointer.x - pos.x, pointer.y + pos.y) < size * 0.45;
    document.documentElement.toggleAttribute("data-over-bee", near);
  };
  const onDown = (e) => {
    if (e.target.closest?.("a, button, dialog")) return;
    if (Math.hypot(e.clientX - pos.x, e.clientY + pos.y) > size * 0.5) return;
    roll = 1;
    puff(18, pos.x, pos.y, 235);
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onDown);

  const pos = new THREE.Vector3(0, 0, 0);
  const vel = new THREE.Vector3();
  const target = new THREE.Vector3();
  const beeSpace = new THREE.Vector3();
  let size = 180;
  let yaw = 0;
  let roll = 0;
  let flap = 0;
  let intro = null;
  let placed = false;

  function choosePerch(diving) {
    if (diving > 0.02 && diving < 1) return { x: 0, y: 0, dive: true };
    if (override?.isConnected) {
      const r = override.getBoundingClientRect();
      if (r.right > 0 && r.left < W && r.top < H && r.bottom > 0) {
        return { x: clamp(r.right - 32, 45, W - 45), y: Math.max(95, r.top - 9), size: Math.min(r.width * 0.36, 86), yaw: 0.35 };
      }
      override = null;
    }
    let best = null;
    let score = Infinity;
    for (const el of perches) {
      const r = el.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const s = Math.hypot((x - W / 2) / W, (y - H / 2) / H);
      if (s < score) {
        score = s;
        const px = Number(el.dataset.size ?? 120) * BEE_SCALE * (W < 700 ? 0.73 : 1);
        const land = "land" in el.dataset;
        best = { x, y: land ? r.top - px * 0.36 : y, size: px, yaw: Number(el.dataset.yaw ?? 0), land };
      }
    }
    return best;
  }

  const matrix = new THREE.Matrix4();
  const quat = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const v3 = new THREE.Vector3();
  const scale3 = new THREE.Vector3();

  function updateMembers(t, dt, offset) {
    const left = field.x - offset;
    if (left < -field.r * 1.5 || left > W + field.r * 1.5) {
      memberMeshes.forEach((m) => (m.visible = false));
      return;
    }
    const grown = clamp((W * 1.02 - left) / (W * 0.5));
    const px = pointer.x - left;
    const py = -(pointer.y - field.y);
    const unit = field.r * 0.078;
    members.forEach((f, i) => {
      const x = Math.cos(f.a + t * 0.02) * f.r * field.r * 0.93;
      const y = Math.sin(f.a + t * 0.02) * f.r * field.r * 0.93;
      const goal = clamp(grown * 1.5 - f.r * 0.5) > 0.02 ? clamp((grown * 1.5 - f.r) * 4) : 0;
      f.size += (goal - f.size) * Math.min(1, dt * 7);
      const near = Math.max(0, 1 - Math.hypot(px - x, py - y) / (field.r * 0.42));
      f.push += (near - f.push) * Math.min(1, dt * 9);
      const s = unit * f.size * (1 + f.push * 0.75) + 0.001;
      v3.set(field.x + x, -field.y + y, f.push * 60);
      quat.setFromEuler(euler.set(-0.25 + Math.sin(t + i) * 0.1, Math.cos(t * 0.8 + i) * 0.12, i + f.push * 1.4));
      matrix.compose(v3, quat, scale3.setScalar(s));
      memberMeshes[i % FLOWER_KINDS.length].setMatrixAt(Math.floor(i / FLOWER_KINDS.length), matrix);
    });
    memberMeshes.forEach((m) => {
      m.visible = true;
      m.instanceMatrix.needsUpdate = true;
    });
  }

  function updateFlowers(t, dt, s) {
    flowers.forEach((o, i) => {
      const { f } = o;
      const x = o.down ? f.group.position.x : f.group.position.x - s.offset;
      const foot = f.group.position.y + (o.down ? s.scroll : s.past);
      const seen = x > -120 && x < W + 120 && foot > -H - 60 && foot < 200;
      f.group.visible = seen;
      if (!seen) return;
      o.bloom += (1 - o.bloom) * Math.min(1, dt * (2.2 + (i % 5) * 0.5));
      const hx = x + f.head.position.x;
      const hy = foot + f.head.position.y;
      const beePush = clamp(1 - Math.hypot(hx - pos.x, hy - pos.y) / 150) * Math.sign(hx - pos.x || 1);
      const handPush = clamp(1 - Math.hypot(hx - pointer.x, hy + pointer.y) / 120) * Math.sign(hx - pointer.x || 1);
      const goal = -(beePush * 0.25 + handPush * 0.42);
      o.speed += ((goal - o.kick) * 46 - o.speed * 4.2) * dt;
      o.kick += o.speed * dt;
      f.group.rotation.z = o.kick + Math.sin(t * 1.1 + f.seed) * 0.035;
      f.group.scale.setScalar(Math.max(0.001, o.bloom));
      f.head.rotation.z = Math.sin(t * 0.5 + f.seed) * 0.12 + o.kick * 0.8;
    });
  }

  function updateGiant(t, s) {
    const x = bloomAt.x - s.offset;
    giant.visible = x < W * 1.6 && s.dive < 0.98;
    if (!giant.visible) return;
    const p = s.dive;
    const cover = Math.hypot(W, H) * 2.6;
    const grown = bloomAt.size * Math.pow(cover / bloomAt.size, smooth(clamp(p / 0.68)));
    const breathe = 1 + Math.sin(t * 1.6) * 0.012 * (1 - p);
    giant.scale.set(grown * breathe, grown * breathe, Math.min(grown, 380));
    giant.position.set(bloomAt.x + (W / 2 - x) * smooth(clamp(p / 0.4)), -bloomAt.y + (bloomAt.y - H / 2) * smooth(clamp(p / 0.4)), 0);
    giant.rotation.set(-0.12 * (1 - p), 0.12 * (1 - p), t * 0.05 + p * 1.6);
    giant.material.opacity = 1 - smooth(clamp((p - 0.72) / 0.24));
  }

  function updateBee(t, dt, s, since) {
    const asleep = since < 0;
    const wake = asleep ? 0 : smooth(clamp(since / 0.45));
    const shake = asleep ? 0 : Math.sin(clamp((since - 0.35) / 0.65) * Math.PI);
    const flying = since > 1;

    let perch;
    if (!flying) {
      perch = { x: W / 2, y: H * 0.46, size: Math.min(W * 0.42, H * 0.25, 205), yaw: -0.45 };
    } else perch = choosePerch(s.dive);
    if (!perch) return;

    if (perch.dive) {
      const k = smooth(clamp(s.dive / 0.5));
      const from = bloomAt.x - s.offset;
      perch.x = from + (W / 2 - from) * k + Math.sin(s.dive * 14) * W * 0.12 * (1 - k);
      perch.y = bloomAt.y + (H / 2 - bloomAt.y) * k;
      perch.size = (W < 700 ? 68 : 106) * (1 - k * 0.45);
      perch.yaw = Math.sin(s.dive * 9) * 0.8;
    }

    target.set(perch.x, -perch.y, 0);
    if (flying && pointer.seen && !perch.land && !override) {
      target.x += clamp((pointer.x - perch.x) * 0.08, -37, 37);
      target.y += clamp((-pointer.y + perch.y) * 0.08, -30, 30);
    }
    if (!placed) {
      pos.copy(target);
      if (flying) pos.set(-200, -H * 0.3, 0);
      placed = true;
    }
    const gap = Math.hypot(target.x - pos.x, target.y - pos.y);
    const settled = perch.land && gap < 26;
    if (flying && !settled) {
      target.y += Math.sin(t * 2.1) * 9;
      target.x += Math.sin(t * 1.3) * 7;
    }
    vel.x += ((target.x - pos.x) * 20 - vel.x * 6.6) * dt;
    vel.y += ((target.y - pos.y) * 20 - vel.y * 6.6) * dt;
    pos.addScaledVector(vel, dt);
    size += (perch.size - size) * Math.min(1, dt * 4);

    const pace = Math.hypot(vel.x, vel.y);
    if (flying && pace > 310 && Math.random() < dt * 16) puff(1, pos.x, pos.y - size * 0.2, 40);

    const turn = clamp(vel.x * 0.0021, -1.15, 1.15);
    yaw += (turn + perch.yaw * (1 - Math.min(1, Math.abs(turn) * 1.4)) - yaw) * Math.min(1, dt * 7);
    roll = Math.max(0, roll - dt * 1.35);
    flap += ((flying ? (settled ? 0.12 : 1) : since > 0.6 ? 1 : 0) - flap) * Math.min(1, dt * 8);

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
    bee.update(t, dt, {
      lookX: lookX * wake,
      lookY: lookY * wake,
      velocity: beeSpace,
      wake,
      shake,
      flap,
    });
  }

  function updatePollen(dt) {
    grains.forEach((g, i) => {
      g.life = Math.max(0, g.life - dt);
      if (g.life) {
        g.v.y -= 260 * dt;
        g.v.multiplyScalar(Math.exp(-1.6 * dt));
        g.p.addScaledVector(g.v, dt);
      }
      matrix.makeScale(1, 1, 1).setPosition(g.p);
      matrix.scale(scale3.setScalar(g.life ? g.size * Math.min(1, (g.life / g.max) * 2) : 0.0001));
      pollen.setMatrixAt(i, matrix);
    });
    pollen.instanceMatrix.needsUpdate = true;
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
    if (intro?.done) adapt(now);
    const t = now / 1000;
    if (intro?.start === null) intro.start = t - intro.skip;
    const since = intro ? t - intro.start : -1;

    side.position.set(-s.offset, s.past, 0);
    down.position.y = s.scroll;
    if (intro && !intro.done) {
      const open = clamp((since - 1.05) / 0.95);
      onOpen(open);
      if (open === 1) intro.done = true;
    }

    const nameSeen = s.offset < slot.x + slot.w && s.past < H;
    letters.group.visible = nameSeen && since > 1.2;
    if (letters.group.visible) {
      const gx = letters.group.position.x - s.offset;
      const gy = letters.group.position.y;
      letters.update(t, dt, since - 1.25, [
        { x: pointer.x - gx, y: -pointer.y - gy, r: slot.h * 0.34, force: 26 },
        { x: pos.x - gx, y: pos.y - gy, r: size * 0.75, force: 20 },
      ]);
    }
    updateBee(t, dt, s, since);
    if (since > 1) {
      side.visible = down.visible = true;
      updateFlowers(t, dt, s);
      updateMembers(t, dt, s.offset);
      updateGiant(t, s);
    } else side.visible = down.visible = false;
    updatePollen(dt);
    renderer.render(scene, camera);
  }

  return {
    measure,
    update,
    /** Wakes the bee and opens the page. `skip` starts part-way through, in seconds. */
    open(skip = 0) {
      intro = { start: null, skip, done: false };
    },
    warm,
    /** Sends the bee to an element, or back to its own path with null. */
    visit(el) {
      override = el;
    },
    destroy() {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.documentElement.removeAttribute("data-over-bee");
      environment.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
