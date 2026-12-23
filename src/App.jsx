import { useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { Sideways } from "./sections/Sideways";
import { Projects } from "./sections/Projects";
import { Photos } from "./sections/Photos";
import { Contact } from "./sections/Contact";
import { Header } from "./sections/Header";
import { Gate } from "./sections/Gate";
import { createScroll } from "./world/scroll";
import { arrival, leave } from "./place";

const SEEN = "sky-open";
const FAR = 1.6;
// How long the page takes to carry itself through the clouds, in seconds.
const CROSSING = 2.1;

/** Eases to a stop from a starting speed, where 1 covers the distance in the given time. */
const glide = (speed) => (v) => speed * v * (1 - v) ** 2 + v * v * (3 - 2 * v);
const ease = (v) => v * v * (3 - 2 * v);

function canFly() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (window.innerHeight < 480) return false;
  return Boolean(document.createElement("canvas").getContext("webgl2"));
}

export default function App() {
  const [plain, setPlain] = useState(() => !canFly());
  const [loading, setLoading] = useState(!plain);
  const rootRef = useRef(null);
  const hostRef = useRef(null);
  const engine = useRef(null);

  useEffect(() => {
    if (plain) {
      const { y, el } = arrival();
      if (y !== null) window.scrollTo(0, y);
      else el?.scrollIntoView();
      return;
    }
    const root = rootRef.current;
    const scroll = createScroll(root);
    const lenis = new Lenis({ autoRaf: false, lerp: 0.09, virtualScroll: (e) => onInput(e) });
    const observer = new ResizeObserver(() => measure());
    let stage = null;
    let frame = 0;
    let stopped = false;
    let last = performance.now();
    // Clouds outside of scrolling: `to` is 1 while closing and 0 while clearing.
    const veil = { value: 1, to: 1, rate: 1, then: null };
    history.scrollRestoration = "manual";

    // The clouds follow the scroll. If it stops among them, the page finishes
    // the crossing at the speed it still has, so they never rest half closed.
    let quiet = 0;
    let speed = 0;
    let lastY = 0;
    const carrying = () => (lenis.isScrolling === "smooth" && lenis.userData.carry) || 0;
    function onInput({ deltaY, event }) {
      // A trackpad fades out in tiny steps; waiting for the last one would stall the clouds.
      if (event.type !== "wheel" || Math.abs(deltaY) > 10) quiet = 0;
      // More scrolling the same way would only slow the glide; the other way turns it back.
      if (event.type !== "wheel" || event.ctrlKey || deltaY * carrying() <= 0) return true;
      event.preventDefault();
      return false;
    }
    function carry(dt) {
      const { m, heading, pointer } = scroll.state;
      const y = window.scrollY;
      const native = lenis.isScrolling !== "smooth" && Math.abs(y - lastY) > 0.5;
      quiet = native || (pointer.active && pointer.touch) ? 0 : quiet + dt;
      speed += ((y - lastY) / Math.max(dt, 0.001) - speed) * 0.4;
      lastY = y;
      const edge = m.H * 0.03;
      if (quiet < 0.15 || carrying() || veil.to || y < m.distance + edge || y > m.end - edge) return;
      const to = heading > 0 ? m.end : m.distance;
      const pace = Math.max(0, speed / (to - y));
      // Past 2.5 the curve would overshoot, so a fast flick gets a shorter glide.
      const duration = Math.min(CROSSING * Math.max(0.4, Math.abs(to - y) / (m.end - m.distance)), 2.5 / pace);
      lenis.scrollTo(to, { duration, easing: glide(pace * duration), force: true, userData: { carry: heading } });
    }

    function measure() {
      scroll.measure();
      stage?.measure(scroll.state.m);
      lenis.resize();
    }

    function tick(now) {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      lenis.raf(now);
      const step = dt * veil.rate;
      veil.value = veil.to ? Math.min(1, veil.value + step) : Math.max(0, veil.value - step);
      if (veil.value === 1 && veil.then) {
        veil.then();
        Object.assign(veil, { then: null, to: 0, rate: 1 / 1.1 });
      }
      const state = scroll.update(now, ease(veil.value));
      carry(dt);
      stage?.update(now, dt, state);
    }

    // Far jumps close the clouds, move behind them, and clear.
    const go = (el, options) => {
      const to = scroll.positionOf(el);
      const jump = () => lenis.scrollTo(scroll.positionOf(el), { immediate: true, force: true });
      if (options || Math.abs(to - window.scrollY) < window.innerHeight * FAR) {
        lenis.scrollTo(to, { duration: 1.2, force: true, ...options });
      } else Object.assign(veil, { to: 1, rate: 1 / 0.8, then: jump });
    };
    engine.current = go;

    // Tabbing to something further along the track brings it into view.
    const onFocus = (e) => {
      const r = e.target.getBoundingClientRect();
      if (e.target.closest("[data-track]") && (r.left < 0 || r.right > window.innerWidth || r.bottom < 0)) go(e.target, { duration: 0.6 });
    };
    root.addEventListener("focusin", onFocus);

    async function start() {
      lenis.stop();
      const [{ createStage }] = await Promise.all([
        import("./world/stage"),
        document.fonts.ready,
        ...[...root.querySelectorAll("[data-gate] img")].map((img) => img.decode().catch(() => {})),
      ]);
      if (stopped) return;
      stage = createStage({
        host: hostRef.current,
        root,
        lite: window.innerWidth < 800,
      });
      measure();
      ["[data-inner]", "[data-track]", "#projects", "#involvement"].forEach((s) => observer.observe(root.querySelector(s)));
      const { y, el } = arrival();
      if (y !== null) lenis.scrollTo(y, { immediate: true, force: true });
      else if (el) go(el, { immediate: true });
      scroll.update(performance.now(), 1);
      await stage.warm();
      if (stopped) return;
      Object.assign(veil, { to: 0, rate: el || y !== null || sessionStorage.getItem(SEEN) ? 1 : 1 / 2.2 });
      sessionStorage.setItem(SEEN, "1");
      setLoading(false);
      lenis.start();
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
    start().catch((error) => {
      console.error(error);
      if (stopped) return;
      setLoading(false);
      setPlain(true);
    });

    return () => {
      stopped = true;
      engine.current = null;
      cancelAnimationFrame(frame);
      root.removeEventListener("focusin", onFocus);
      observer.disconnect();
      scroll.destroy();
      stage?.destroy();
      lenis.destroy();
    };
  }, [plain]);

  const onGo = useCallback((e) => {
    if (!engine.current) return;
    e.preventDefault();
    const hash = e.currentTarget.getAttribute("href");
    window.history.replaceState(null, "", hash);
    engine.current(document.getElementById(hash.slice(1)));
  }, []);

  return (
    <div ref={rootRef} onClick={leave} className="site" data-plain={plain ? "" : undefined} data-loading={loading ? "" : undefined}>
      <div data-backdrop className="backdrop" />
      <Header onGo={onGo} />
      <main>
        <Sideways plain={plain} loading={loading} />
        <Projects />
        <Photos />
      </main>
      <Contact />
      {!plain && <Gate />}
      {loading && (
        <p className="sr-only" role="status">
          Loading
        </p>
      )}
      <div ref={hostRef} className="world" aria-hidden="true" />
    </div>
  );
}
