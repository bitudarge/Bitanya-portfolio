import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";

// A number that counts up from zero the first time it scrolls into view.
// The final value is rendered from the start, so screen readers, no-JS
// visitors and reduced-motion users always get the real number, and the
// width is reserved with tabular figures so the sentence never reflows.
export const CountUp = ({ to, suffix = "", className }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 1 });
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!inView || reduced) return;
    const controls = animate(0, to, {
      duration: 1.4,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = `${Math.round(v)}${suffix}`;
      },
    });
    return () => controls.stop();
  }, [inView, reduced, to, suffix]);

  return (
    <span ref={ref} data-no-split className={className} style={{ fontVariantNumeric: "tabular-nums" }}>
      {to}
      {suffix}
    </span>
  );
};
