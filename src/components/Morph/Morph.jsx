import { useEffect, useRef } from "react";
import styles from "./Morph.module.css";

// The 3D chunk loads after the page is idle so it never delays first paint.
export const Morph = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    let dispose;
    let cancelled = false;
    const load = () =>
      import("./scene")
        .then(({ startScene }) => {
          if (!cancelled) dispose = startScene(canvasRef.current);
        })
        .catch(() => {});
    const idle = "requestIdleCallback" in window;
    const id = idle ? requestIdleCallback(load, { timeout: 2000 }) : setTimeout(load, 600);
    return () => {
      cancelled = true;
      if (idle) cancelIdleCallback(id);
      else clearTimeout(id);
      dispose?.();
    };
  }, []);

  return <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />;
};
