import { useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import "@fontsource-variable/newsreader";
import { Sideways } from "./sections/Sideways";
import { Photos } from "./sections/Photos";
import { Contact } from "./sections/Contact";
import { Menu } from "./sections/Menu";
import { Details } from "./sections/Details";
import { createScroll } from "./world/scroll";

const SEEN = "bee-awake";
const SLEEP_MS = 1100;

function canFly() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (window.innerHeight < 590 || (window.innerWidth < 760 && window.innerHeight < 640)) return false;
  return Boolean(document.createElement("canvas").getContext("webgl2"));
}

// A honeycomb-shaped hole in the loading screen; 0 is closed, 1 is fully open.
function hexHole(open) {
  if (!open) return "none";
  const r = Math.pow(open, 2.2) * Math.hypot(window.innerWidth, window.innerHeight) * 0.75;
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight * 0.46;
  const hex = Array.from({ length: 7 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2 + open * 0.6;
    return `${cx + Math.cos(a) * r}px ${cy + Math.sin(a) * r}px`;
  });
  return `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${hex.join(", ")}, 0 0)`;
}

export default function App() {
  const [plain, setPlain] = useState(() => !canFly());
  const [loading, setLoading] = useState(!plain);
  const [item, setItem] = useState(null);
  const rootRef = useRef(null);
  const hostRef = useRef(null);
  const loaderRef = useRef(null);
  const engine = useRef(null);

  useEffect(() => {
    if (plain) return;
    const root = rootRef.current;
    const scroll = createScroll(root);
    const lenis = new Lenis({ autoRaf: false, lerp: 0.09 });
    const observer = new ResizeObserver(() => measure());
    let stage = null;
    let frame = 0;
    let stopped = false;
    let last = performance.now();
    history.scrollRestoration = "manual";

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
      const state = scroll.update();
      stage?.update(now, dt, state);
    }

    const go = (el, options) => lenis.scrollTo(scroll.positionOf(el), { duration: 1.8, force: true, ...options });
    engine.current = { go, visit: (el) => stage?.visit(el) };

    // Tabbing to something further along the track brings it into view.
    const onFocus = (e) => {
      const r = e.target.getBoundingClientRect();
      if (e.target.closest("[data-track]") && (r.left < 0 || r.right > window.innerWidth)) go(e.target, { duration: 0.6 });
    };
    root.addEventListener("focusin", onFocus);

    async function start() {
      lenis.stop();
      const began = performance.now();
      const [{ createStage }] = await Promise.all([import("./world/stage"), document.fonts.ready]);
      if (stopped) return;
      stage = createStage({
        host: hostRef.current,
        root,
        lite: window.innerWidth < 800,
        onOpen(open) {
          const el = loaderRef.current;
          if (!el) return;
          el.style.clipPath = hexHole(open);
          if (open > 0.35) lenis.start();
          if (open === 1) {
            setLoading(false);
            sessionStorage.setItem(SEEN, "1");
          }
        },
      });
      measure();
      [root.querySelector("[data-inner]"), root.querySelector("[data-track]"), root.querySelector("[data-pile]")].forEach(
        (el) => observer.observe(el)
      );
      const linked = document.getElementById(window.location.hash.slice(1));
      if (linked) go(linked, { immediate: true });
      frame = requestAnimationFrame(tick);
      await stage.warm();
      if (stopped) return;
      const seen = linked || sessionStorage.getItem(SEEN);
      if (!seen) await new Promise((r) => setTimeout(r, Math.max(0, SLEEP_MS - (performance.now() - began))));
      if (stopped) return;
      last = performance.now();
      stage.open(seen ? 1.05 : 0);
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
    engine.current.go(document.getElementById(hash.slice(1)));
  }, []);
  const onVisit = useCallback((el) => engine.current?.visit(el), []);
  const onClose = useCallback(() => setItem(null), []);

  return (
    <div ref={rootRef} className="site" data-plain={plain ? "" : undefined} data-loading={loading ? "" : undefined}>
      <div data-backdrop className="backdrop" />
      <Menu onGo={onGo} />
      <main>
        <Sideways onOpen={setItem} onVisit={onVisit} onGo={onGo} />
        <Photos onOpen={setItem} />
      </main>
      <Contact />
      <Details item={item} onClose={onClose} />
      {loading && (
        <div ref={loaderRef} className="loader" role="status">
          <span>Loading</span>
        </div>
      )}
      <div ref={hostRef} className="world" aria-hidden="true" />
    </div>
  );
}
