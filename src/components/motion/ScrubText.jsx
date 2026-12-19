import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

// A block of text that "reads itself in": words start faint and fill to
// full strength as the block scrolls up the screen, tied to scroll
// position so scrolling back reverses it. Nested accent spans keep their
// own color because only opacity changes. Anything marked
// `data-no-split` (the CountUp numbers) is left whole at full strength.
export const ScrubText = ({ className, children }) => {
  const ref = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const split = SplitText.create(ref.current, {
      type: "words",
      ignore: "[data-no-split]",
      autoSplit: true,
      onSplit: (self) =>
        gsap.fromTo(
          self.words,
          { opacity: 0.18 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.1,
            scrollTrigger: {
              trigger: ref.current,
              start: "top 85%",
              end: "bottom 55%",
              scrub: true,
            },
          }
        ),
    });
    return () => split.revert();
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
};
