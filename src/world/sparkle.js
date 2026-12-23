import * as THREE from "three";

const MAX = 320;
const LIFE = 3.2;
const GAP = 13;

const vertexShader = `
  attribute vec3 look;
  uniform float sharpness;
  varying float alpha;
  varying float spin;
  void main() {
    alpha = look.y;
    spin = look.z;
    gl_PointSize = look.x * sharpness;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  varying float alpha;
  varying float spin;
  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    p = mat2(cos(spin), -sin(spin), sin(spin), cos(spin)) * p;
    float d = sqrt(abs(p.x)) + sqrt(abs(p.y));
    float star = 1.0 - smoothstep(0.82, 1.0, d);
    float glow = 0.4 * pow(max(0.0, 1.0 - length(p)), 2.0);
    vec3 color = mix(vec3(1.0, 0.86, 0.42), vec3(1.0, 0.83, 0.33), star);
    gl_FragColor = vec4(color, max(star, glow) * alpha);
  }
`;

/** Light yellow sparkles the bee leaves behind, held in place as the track moves. */
export function createSparkles() {
  const position = new THREE.BufferAttribute(new Float32Array(MAX * 3), 3);
  const look = new THREE.BufferAttribute(new Float32Array(MAX * 3), 3);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", position);
  geometry.setAttribute("look", look);
  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: { sharpness: { value: 1 } },
    transparent: true,
    depthWrite: false,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;

  let sparks = [];
  let last = null;
  let owed = 0;

  return {
    points,
    /** `x` and `y` are the bee in screen pixels; `strength` 0 stops new sparkles. */
    update(t, dt, { x, y, offset, strength, sharpness }) {
      const to = { x: x + offset, y };
      if (strength && last) {
        const moved = Math.hypot(to.x - last.x, to.y - last.y);
        owed = Math.min(30, owed + (moved / GAP + dt * 5) * (0.5 + strength));
        for (; owed >= 1; owed--) {
          const k = Math.random();
          sparks.push({
            x: last.x + (to.x - last.x) * k + (Math.random() - 0.5) * 34,
            y: last.y + (to.y - last.y) * k + (Math.random() - 0.5) * 34,
            size: (9 + Math.random() ** 2 * 19) * (0.75 + strength * 0.5),
            strength,
            turn: Math.random() * 6,
            age: 0,
          });
        }
        if (sparks.length > MAX) sparks = sparks.slice(-MAX);
      }
      last = to;
      sparks = sparks.filter((s) => (s.age += dt) < LIFE);
      sparks.forEach((s, i) => {
        const k = s.age / LIFE;
        const twinkle = 0.72 + 0.28 * Math.sin(t * 5 + s.turn * 3);
        position.setXYZ(i, s.x - offset, -(s.y + k * k * 46), 0);
        look.setXYZ(i, s.size, Math.min(1, s.age * 7) * (1 - k) * twinkle * Math.min(1, s.strength), s.turn * 0.12);
      });
      geometry.setDrawRange(0, sparks.length);
      material.uniforms.sharpness.value = sharpness;
      position.needsUpdate = look.needsUpdate = true;
    },
    destroy() {
      geometry.dispose();
      material.dispose();
    },
  };
}
