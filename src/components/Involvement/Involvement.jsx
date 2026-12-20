import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./Involvement.module.css";
import { RevealHeading } from "../motion/RevealHeading";
import story from "../../data/involvementStory.json";
import { getImageUrl } from "../../utils";

gsap.registerPlugin(ScrollTrigger);

const HIDDEN = "inset(100% 0% 0% 0%)";
const SHOWN = "inset(0% 0% 0% 0%)";

export const Involvement = () => {
  const sectionRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const mm = gsap.matchMedia();

    const reveal = (card, scrollTrigger) => {
      const mask = card.querySelector("[data-mask]");
      if (!mask) return;
      gsap
        .timeline({ scrollTrigger })
        .fromTo(mask, { clipPath: HIDDEN }, { clipPath: SHOWN, duration: 1.1, ease: "expo.out" })
        .fromTo(mask.firstChild, { scale: 1.15 }, { scale: 1, duration: 1.4, ease: "expo.out" }, 0);
    };

    // Computer: the section holds still while the row slides left.
    mm.add("(min-width: 831px) and (prefers-reduced-motion: no-preference)", () => {
      section.dataset.pinned = "";
      const distance = () => {
        const { paddingLeft, paddingRight } = getComputedStyle(viewport);
        const room = viewport.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
        return Math.max(0, track.scrollWidth - room);
      };

      const slide = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => "+=" + distance(),
          scrub: 0.5,
          pin: true,
          invalidateOnRefresh: true,
        },
      });

      track.querySelectorAll("[data-card]").forEach((card) => {
        const inView = card.offsetLeft < viewport.clientWidth;
        reveal(
          card,
          inView
            ? { trigger: section, start: "top 60%", once: true }
            : { trigger: card, containerAnimation: slide, start: "left 92%", once: true },
        );
      });

      return () => delete section.dataset.pinned;
    });

    // Phone: a row you swipe; the photos rise in once the row comes into view.
    mm.add("(max-width: 830px) and (prefers-reduced-motion: no-preference)", () => {
      track.querySelectorAll("[data-card]").forEach((card) =>
        reveal(card, { trigger: viewport, start: "top 75%", once: true }),
      );
    });

    return () => mm.revert();
  }, []);

  return (
    <section ref={sectionRef} className={styles.container} id="involvement">
      <RevealHeading className={styles.title}>Involvement</RevealHeading>

      <div
        ref={viewportRef}
        className={styles.viewport}
        tabIndex={0}
        role="region"
        aria-label="Involvement, scrolls sideways"
      >
        <ol ref={trackRef} className={styles.track}>
          {story.map((item) => (
            <li
              key={item.title}
              className={item.src || item.placeholder ? styles.card : styles.textCard}
              data-card
            >
              {item.placeholder && (
                <div className={styles.photoMask} data-mask>
                  <div className={styles.placeholder} aria-hidden="true">
                    {item.placeholder}
                  </div>
                </div>
              )}
              {item.src && (
                <div className={styles.photoMask} data-mask>
                  <img
                    className={styles.photo}
                    src={getImageUrl(item.src)}
                    alt={item.title}
                    loading="lazy"
                  />
                </div>
              )}
              <h3 className={styles.itemTitle}>{item.title}</h3>
              {item.when && <p className={styles.when}>{item.when}</p>}
              {item.body && <p className={styles.body}>{item.body}</p>}
              {item.link && (
                <a className={styles.link} href={item.link.href}>
                  {item.link.label} <span aria-hidden="true">↗</span>
                </a>
              )}
              {item.roles && (
                <ul className={styles.roles}>
                  {item.roles.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};
