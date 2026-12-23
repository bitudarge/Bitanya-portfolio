const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** Clouds that move out of the pointer's way and drift back once it leaves. */
export function createParting(images) {
  let clouds = [];
  return {
    measure() {
      clouds = images.map((el, i) => {
        const box = el.parentElement;
        return {
          el,
          i,
          depth: Number(box.dataset.cloud),
          x: box.offsetLeft + box.offsetWidth / 2,
          y: box.offsetTop + box.offsetHeight / 2,
          w: box.offsetWidth,
          dx: clouds[i]?.dx ?? 0,
          dy: clouds[i]?.dy ?? 0,
        };
      });
    },
    update(now, dt, { offset, pointer, m }) {
      if (offset > m.W * 1.5) return;
      clouds.forEach((c) => {
        const fromX = c.x - offset * (1 - c.depth) - pointer.x;
        const fromY = c.y - pointer.y;
        const far = Math.hypot(fromX, fromY) || 1;
        const push = pointer.active ? clamp(1 - far / (c.w * 0.66 + 110)) : 0;
        const reach = Math.sqrt(push) * c.w * 0.72;
        const follow = 1 - Math.exp(-dt * (push ? 4 : 1.4));
        c.dx += ((fromX / far) * reach - c.dx) * follow;
        c.dy += ((fromY / far) * reach * 0.7 - c.dy) * follow;
        const x = c.dx + Math.sin(now / 3400 + c.i * 1.9) * 12;
        const y = c.dy + Math.cos(now / 4100 + c.i * 2.3) * 8;
        c.el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      });
    },
  };
}
