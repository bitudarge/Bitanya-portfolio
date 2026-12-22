import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import styles from "./Hero.module.css";
import { Typewriter } from "./Typewriter";

gsap.registerPlugin(ScrollTrigger, SplitText);

const BASE_WEIGHT = 400;
const PEAK_WEIGHT = 720;
const RADIUS = 280;

export const Hero = () => {
  const rootRef = useRef(null);
  const nameRef = useRef(null);
  const introRef = useRef(null);
  const typewriterRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const name = nameRef.current;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const split = SplitText.create(name, {
        type: "lines,chars",
        mask: "lines",
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.chars, {
            yPercent: 110,
            duration: 1.1,
            ease: "expo.out",
            stagger: 0.035,
            delay: 0.1,
          }),
      });

      gsap.to([name, introRef.current], {
        yPercent: -14,
        opacity: 0.2,
        ease: "none",
        scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
      });

      // Letters near the pointer get heavier (Newsreader is a variable font).
      const pointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
      if (!pointer) return () => split.revert();

      let frame = 0;
      const onMove = (e) => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          split.chars.forEach((char) => {
            const r = char.getBoundingClientRect();
            const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
            const t = Math.max(0, 1 - d / RADIUS);
            gsap.to(char, {
              fontWeight: BASE_WEIGHT + (PEAK_WEIGHT - BASE_WEIGHT) * t,
              duration: 0.5,
              ease: "power3.out",
              overwrite: "auto",
            });
          });
        });
      };
      const onLeave = () =>
        gsap.to(split.chars, { fontWeight: BASE_WEIGHT, duration: 0.8, ease: "power3.out", overwrite: "auto" });

      root.addEventListener("pointermove", onMove);
      root.addEventListener("pointerleave", onLeave);
      return () => {
        cancelAnimationFrame(frame);
        root.removeEventListener("pointermove", onMove);
        root.removeEventListener("pointerleave", onLeave);
        split.revert();
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section id="home" ref={rootRef} className={styles.container}>
      <button
        type="button"
        className={styles.shape}
        data-morph-slot="home"
        aria-label="Next role"
        onClick={() => typewriterRef.current?.next()}
      />
      <h1 ref={nameRef} className={styles.name}>
        Bitanya
        <br />
        Darge
      </h1>
      <div ref={introRef} className={styles.intro}>
        <Typewriter controls={typewriterRef} />
      </div>
    </section>
  );
};
