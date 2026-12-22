import * as THREE from "three";

const COLORS = {
  honey: new THREE.Color("#ffc53d"),
  cream: new THREE.Color("#fff3d2"),
  cocoa: new THREE.Color("#4a2f22"),
  blush: new THREE.Color("#ff9fae"),
};

const furVertex = /* glsl */ `
  uniform float uShells, uLength, uPart;
  uniform vec3 uBend;
  uniform vec3 uRadii;
  varying vec3 vDir;
  varying vec3 vN;
  varying vec3 vView;
  varying float vH;
  varying float vBare;

  float near(vec3 d, vec3 c, float inner, float outer) {
    return 1.0 - smoothstep(inner, outer, distance(d, normalize(c)));
  }

  void main() {
    vH = float(gl_InstanceID) / (uShells - 1.0);
    vDir = normalize(position);
    vec3 n = normalize(vDir / uRadii);
    float len = uLength;
    vBare = 0.0;
    if (uPart < 0.5) {
      vec3 m = vec3(abs(vDir.x), vDir.yz);
      vBare = max(near(m, vec3(0.50, 0.10, 0.84), 0.36, 0.52), near(vDir, vec3(0.0, -0.42, 0.9), 0.14, 0.42) * 0.8);
      len *= 1.0 - 0.82 * vBare;
      len *= 1.0 + 0.7 * near(vDir, vec3(0.0, 1.0, 0.25), 0.0, 0.45);
    } else if (uPart < 1.5) {
      len *= 1.0 + 0.35 * smoothstep(0.0, 0.9, vDir.z);
    }
    float curl = vH * vH;
    vec3 p = vDir * uRadii + n * len * vH;
    p += (uBend + vec3(0.0, -0.28, -0.12)) * len * curl;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vN = normalize(normalMatrix * n);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const furFragment = /* glsl */ `
  uniform float uDensity, uPart;
  uniform vec3 uHoney, uCream, uCocoa, uBlush;
  varying vec3 vDir;
  varying vec3 vN;
  varying vec3 vView;
  varying float vH;
  varying float vBare;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  // Strands sit on the faces of a cube, which avoids the pinched poles of sphere UVs.
  vec3 cubeUv(vec3 d) {
    vec3 a = abs(d);
    if (a.x >= a.y && a.x >= a.z) return vec3(atan(d.yz / a.x), d.x > 0.0 ? 0.0 : 1.0);
    if (a.y >= a.z) return vec3(atan(d.xz / a.y), d.y > 0.0 ? 2.0 : 3.0);
    return vec3(atan(d.xy / a.z), d.z > 0.0 ? 4.0 : 5.0);
  }

  void main() {
    vec3 cu = cubeUv(normalize(vDir));
    vec2 g = cu.xy * uDensity;
    vec3 id = vec3(floor(g), cu.z * 37.0);
    float r1 = hash(id + 1.7);
    float r2 = hash(id + 9.2);
    float r3 = hash(id + 23.1);
    float tall = 0.55 + 0.45 * r3;
    if (vH > 0.0) {
      float d = length(fract(g) - 0.5 - (vec2(r1, r2) - 0.5) * 0.45);
      float thick = 0.56 * pow(max(0.0, 1.0 - vH / tall), 0.6);
      if (d > thick) discard;
    }

    float wob = (r1 - 0.5) * 0.09;
    vec3 col = uHoney;
    if (uPart < 0.5) {
      col = mix(uHoney, uCream, smoothstep(0.05, -0.5, vDir.y + wob) * smoothstep(-0.1, 0.5, vDir.z));
      vec3 m = vec3(abs(vDir.x), vDir.yz);
      float cheek = 1.0 - smoothstep(0.08, 0.3, distance(m, normalize(vec3(0.72, -0.36, 0.62))));
      col = mix(col, uBlush, cheek * 0.85);
    } else if (uPart < 1.5) {
      col = mix(uHoney, uCream, smoothstep(-0.1, 0.5, vDir.z + wob));
    } else {
      float s = vDir.z + wob;
      float band = smoothstep(0.42, 0.36, s) * smoothstep(0.08, 0.14, s);
      band += smoothstep(-0.2, -0.26, s) * smoothstep(-0.56, -0.5, s);
      band += smoothstep(-0.82, -0.88, s);
      col = mix(uHoney, uCocoa, clamp(band, 0.0, 1.0));
    }
    col *= 0.88 + 0.24 * r2;

    vec3 n = normalize(vN);
    float key = clamp(dot(n, normalize(vec3(0.45, 0.8, 0.55))) * 0.55 + 0.45, 0.0, 1.0);
    float ao = mix(0.5, 1.08, max(pow(vH, 0.7), vBare * 0.75));
    vec3 light = mix(vec3(0.7, 0.67, 0.8), vec3(1.16, 1.11, 1.02), key);
    float rim = pow(1.0 - clamp(dot(n, normalize(vView)), 0.0, 1.0), 2.6);
    col = col * light * ao + rim * vH * mix(col, vec3(1.0), 0.55) * 0.38;
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

function furPart({ part, radii, length, density, shells, segments }) {
  const base = new THREE.IcosahedronGeometry(1, segments);
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute("position", base.getAttribute("position"));
  geometry.instanceCount = shells;
  const material = new THREE.ShaderMaterial({
    vertexShader: furVertex,
    fragmentShader: furFragment,
    uniforms: {
      uPart: { value: part },
      uRadii: { value: new THREE.Vector3(...radii) },
      uLength: { value: length },
      uDensity: { value: density },
      uShells: { value: shells },
      uBend: { value: new THREE.Vector3() },
      uHoney: { value: COLORS.honey },
      uCream: { value: COLORS.cream },
      uCocoa: { value: COLORS.cocoa },
      uBlush: { value: COLORS.blush },
    },
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  return mesh;
}

function eyeTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d");
  g.fillStyle = "#1a0f0c";
  g.fillRect(0, 0, 512, 512);
  // Sphere UVs: the point facing +Z sits at u = 0.25, v = 0.5.
  g.translate(128, 256);
  g.scale(0.5, 1);
  const iris = g.createRadialGradient(0, 30, 20, 0, 0, 150);
  iris.addColorStop(0, "#1a0f0c");
  iris.addColorStop(0.5, "#2a1610");
  iris.addColorStop(0.82, "#6b3a1c");
  iris.addColorStop(1, "#1a0f0c");
  g.fillStyle = iris;
  g.beginPath();
  g.arc(0, 0, 150, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#120a08";
  g.beginPath();
  g.arc(0, -6, 92, 0, Math.PI * 2);
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function wingGeometry(length, width) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(length * 0.2, width * 0.75, length * 0.75, width * 0.95, length, width * 0.35);
  s.bezierCurveTo(length * 1.08, width * 0.0, length * 0.8, -width * 0.42, length * 0.45, -width * 0.34);
  s.bezierCurveTo(length * 0.2, -width * 0.26, length * 0.06, -width * 0.1, 0, 0);
  const geo = new THREE.ShapeGeometry(s, 24);
  const p = geo.getAttribute("position");
  const uv = geo.getAttribute("uv");
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / length;
    const y = p.getY(i) / width;
    uv.setXY(i, x, y * 0.7 + 0.35);
    p.setZ(i, Math.sin(x * 2.4) * 0.09 - y * y * 0.08);
  }
  geo.computeVertexNormals();
  return geo;
}

const wingMaterial = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv; varying vec3 vN; varying vec3 vView;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv; varying vec3 vN; varying vec3 vView;
      float vein(float d, float w) { return 1.0 - smoothstep(w, w + 0.012, abs(d)); }
      void main() {
        float x = vUv.x, y = vUv.y - 0.35;
        float v = 0.0;
        v = max(v, vein(y - x * 0.62 + x * x * 0.34, 0.006));
        v = max(v, vein(y - x * 0.3 + x * x * 0.1, 0.005));
        v = max(v, vein(y - x * 0.02 + x * x * 0.02, 0.005));
        v = max(v, vein(y + x * 0.3 - x * x * 0.22, 0.004));
        v = max(v, vein(x - 0.55 - y * 0.25, 0.003) * step(0.0, y) * step(y, 0.24));
        float f = 1.0 - abs(dot(normalize(vN), normalize(vView)));
        vec3 irid = 0.5 + 0.5 * cos(6.2831 * (vec3(0.0, 0.33, 0.6) + f * 0.9 + x * 0.35));
        vec3 col = mix(vec3(0.86, 0.95, 1.0), irid, 0.22);
        col = mix(col, vec3(0.55, 0.45, 0.42), v * 0.4);
        gl_FragColor = vec4(col, 0.5 + f * 0.25 + v * 0.25);
        #include <colorspace_fragment>
      }`,
  });

const tube = (points, radius, material, segments = 18) =>
  new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))),
      segments,
      radius,
      10,
      false
    ),
    material
  );

const ball = (radius, material, position) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 20, 16), material);
  m.position.set(...position);
  return m;
};

/**
 * A fuzzy bee facing +Z, about 2.6 units long.
 * `update(t, dt, pose)` takes: lookX/lookY (-1..1), velocity (THREE.Vector3 in
 * bee space), wake (0 asleep .. 1 awake), shake (0..1), flap (0 still .. 1 flying).
 */
export function createBee({ lite = false } = {}) {
  const shells = lite ? 18 : 34;
  const segments = lite ? 14 : 22;
  const fur = (o) => furPart({ shells, segments, ...o });

  const group = new THREE.Group();
  const dark = new THREE.MeshPhysicalMaterial({ color: "#3b261d", roughness: 0.42, clearcoat: 0.5 });
  const lidMaterial = new THREE.MeshStandardMaterial({ color: "#c98414", roughness: 1, envMapIntensity: 0.35, side: THREE.DoubleSide });

  const head = new THREE.Group();
  head.position.set(0, 0.2, 0.66);
  const headFur = fur({ part: 0, radii: [0.66, 0.6, 0.58], length: 0.15, density: 34 });
  head.add(headFur);

  const thoraxFur = fur({ part: 1, radii: [0.52, 0.5, 0.48], length: 0.24, density: 28 });
  thoraxFur.position.set(0, -0.02, 0.02);

  const abdomen = new THREE.Group();
  abdomen.position.set(0, -0.08, -0.32);
  const abdomenFur = fur({ part: 2, radii: [0.64, 0.62, 0.84], length: 0.17, density: 36 });
  abdomenFur.position.set(0, -0.08, -0.52);
  abdomen.add(abdomenFur);
  abdomen.rotation.x = 0.22;

  const eyeMap = eyeTexture();
  const eyeMaterial = new THREE.MeshPhysicalMaterial({
    map: eyeMap,
    roughness: 0.08,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    envMapIntensity: 0.7,
  });
  const glint = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  const eyes = [-1, 1].map((side) => {
    const eye = new THREE.Group();
    eye.position.set(side * 0.29, 0.06, 0.4);
    eye.rotation.y = side * 0.3;
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.245, 40, 32), eyeMaterial);
    globe.scale.set(0.94, 1.1, 0.9);
    const big = ball(0.058, glint, [0.075 - side * 0.02, 0.115, 0.183]);
    big.scale.z = 0.35;
    const small = ball(0.026, glint, [-0.075, -0.075, 0.2]);
    small.scale.z = 0.35;
    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.262, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      lidMaterial
    );
    lid.scale.set(0.95, 1.1, 0.92);
    eye.add(globe, big, small, lid);
    head.add(eye);
    return { eye, globe, lid, glints: [big, small] };
  });

  const mouth = tube(
    [
      [-0.12, -0.225, 0.565],
      [-0.06, -0.275, 0.575],
      [0, -0.29, 0.578],
      [0.06, -0.275, 0.575],
      [0.12, -0.225, 0.565],
    ],
    0.017,
    dark
  );
  head.add(mouth);

  const antennae = [-1, 1].map((side) => {
    const a = new THREE.Group();
    a.position.set(side * 0.2, 0.52, 0.2);
    a.add(
      tube(
        [
          [0, 0, 0],
          [side * 0.05, 0.24, 0.04],
          [side * 0.16, 0.42, 0.16],
          [side * 0.27, 0.45, 0.32],
        ],
        0.026,
        dark
      ),
      ball(0.068, dark, [side * 0.28, 0.45, 0.34])
    );
    head.add(a);
    return a;
  });

  const legs = [];
  for (const side of [-1, 1]) {
    [0.26, 0.02, -0.24].forEach((z, i) => {
      const leg = new THREE.Group();
      leg.position.set(side * 0.3, -0.38, z);
      const reach = i === 0 ? 0.12 : -0.06;
      leg.add(
        tube(
          [
            [0, 0, 0],
            [side * 0.13, -0.16, reach * 0.6],
            [side * 0.12, -0.34, reach],
            [side * 0.07, -0.43, reach + 0.05],
          ],
          0.05,
          dark
        ),
        ball(0.066, dark, [side * 0.07, -0.44, reach + 0.06])
      );
      group.add(leg);
      legs.push({ leg, side, i });
    });
  }

  const wingMat = wingMaterial();
  const wings = [-1, 1].map((side) => {
    const root = new THREE.Group();
    root.position.set(side * 0.16, 0.44, -0.1);
    const fore = new THREE.Mesh(wingGeometry(1.45, 0.72), wingMat);
    fore.rotation.set(-0.95, 0, 0.1);
    const hind = new THREE.Mesh(wingGeometry(0.95, 0.52), wingMat);
    hind.rotation.set(-1.1, 0.42, -0.02);
    hind.position.z = -0.12;
    const flip = new THREE.Group();
    flip.scale.x = side;
    flip.add(fore, hind);
    root.add(flip);
    group.add(root);
    return { root, side };
  });

  group.add(head, thoraxFur, abdomen);

  const furs = [headFur, thoraxFur, abdomenFur];
  const bend = new THREE.Vector3();
  const spring = { x: 0, y: 0, vx: 0, vy: 0 };
  let nextBlink = 2;

  function update(t, dt, pose) {
    const { lookX = 0, lookY = 0, velocity, wake = 1, shake = 0, flap = 1 } = pose;
    const wob = Math.sin(t * 34) * shake;

    head.rotation.set(
      -lookY * 0.35 + (1 - wake) * 0.32 + Math.sin(t * 1.7) * 0.025,
      lookX * 0.55 + wob * 0.3,
      -lookX * 0.12 + wob * 0.22
    );
    abdomen.rotation.x = 0.22 + Math.sin(t * 2.3 + 1) * 0.05;
    abdomen.rotation.y = -wob * 0.25;
    abdomen.scale.setScalar(1 + Math.sin(t * (wake > 0.5 ? 3.1 : 1.6)) * 0.015);

    if (t > nextBlink + 0.16) nextBlink = t + 1.8 + Math.random() * 3.2;
    const blink = t > nextBlink ? Math.sin(((t - nextBlink) / 0.16) * Math.PI) : 0;
    const closed = Math.max(1 - wake, blink);
    eyes.forEach(({ globe, lid, glints }) => {
      // The lid dome points up when open, tucked behind the eye, and rolls forward to close.
      lid.rotation.x = -0.95 + closed * 2.35;
      globe.rotation.y = lookX * 0.22;
      globe.rotation.x = -lookY * 0.18;
      glints.forEach((g) => (g.visible = closed < 0.45));
    });

    const targetX = -velocity.x * 0.5 + wob * 0.6;
    const targetY = -velocity.y * 0.35;
    spring.vx += ((targetX - spring.x) * 130 - spring.vx * 9) * dt;
    spring.vy += ((targetY - spring.y) * 130 - spring.vy * 9) * dt;
    spring.x += spring.vx * dt;
    spring.y += spring.vy * dt;
    antennae.forEach((a, i) => {
      a.rotation.z = spring.x * 0.5 + Math.sin(t * 2.2 + i * 1.4) * 0.05;
      a.rotation.x = -spring.y * 0.5 + (1 - wake) * 0.5 + Math.sin(t * 1.9 + i) * 0.05;
    });

    bend.set(-velocity.x * 0.7 + wob, -velocity.y * 0.7, -Math.abs(velocity.z) * 0.6);
    bend.x += Math.sin(t * 2.6) * 0.06;
    furs.forEach((f) => f.material.uniforms.uBend.value.lerp(bend, 0.25));

    legs.forEach(({ leg, side, i }) => {
      leg.rotation.x = 0.25 + i * 0.12 + Math.sin(t * 3 + i * 0.9 + side) * 0.08 + velocity.z * 0.3;
      leg.rotation.z = -spring.x * 0.25;
    });

    const beat = Math.sin(t * 74) * 0.62 * flap;
    wings.forEach(({ root, side }) => {
      root.rotation.z = side * (0.5 + beat - (1 - flap) * 0.5);
      root.rotation.y = side * (0.32 + (1 - flap) * 0.55 + beat * 0.2);
    });
  }

  return { group, update };
}
