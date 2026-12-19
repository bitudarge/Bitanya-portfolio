import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import styles from "./ProjectCard.module.css";
import { getImageUrl } from "../../utils";

export const ProjectCard = ({
  project: { title, imageSrc, imageFit, description, skills, demo, source, poster },
  index = 0,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const tilt = { stiffness: 180, damping: 18, mass: 0.5 };
  const rotateX = useSpring(useMotionValue(0), tilt);
  const rotateY = useSpring(useMotionValue(0), tilt);

  // Tilts up to 5 degrees toward the pointer. Mouse only, so touch
  // scrolling never wobbles the cards.
  function handleTilt(e) {
    if (prefersReducedMotion || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    rotateY.set(((e.clientX - r.left) / r.width - 0.5) * 10);
    rotateX.set(((e.clientY - r.top) / r.height - 0.5) * -10);
  }

  function resetTilt() {
    rotateX.set(0);
    rotateY.set(0);
  }

  return (
    <motion.div
      className={styles.container}
      initial={prefersReducedMotion ? false : "hidden"}
      whileInView="shown"
      variants={{
        hidden: { opacity: 0, y: 36 },
        // Entrance delay lives on the entrance only - before, it also delayed
        // every hover lift, which is what made the grid feel laggy/choppy.
        shown: {
          opacity: 1,
          y: 0,
          transition: {
            duration: prefersReducedMotion ? 0 : 0.8,
            delay: prefersReducedMotion ? 0 : index * 0.1,
            ease: [0.22, 1, 0.36, 1],
          },
        },
      }}
      viewport={{ once: true, amount: 0.15 }}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      onPointerMove={handleTilt}
      onPointerLeave={resetTilt}
      whileHover={prefersReducedMotion ? undefined : { y: -6, transition: { duration: 0.25, ease: "easeOut" } }}
    >
      {imageSrc ? (
        <motion.div
          className={styles.imageWrap}
          // Wipes in on the card's own in-view trigger: a fully clipped
          // element never counts as visible, so it can't trigger itself.
          variants={{
            hidden: { clipPath: "inset(100% 0% 0% 0%)" },
            shown: {
              clipPath: "inset(0% 0% 0% 0%)",
              transition: { duration: 0.9, delay: 0.15 + index * 0.1, ease: [0.22, 1, 0.36, 1] },
            },
          }}
        >
          <img
            src={getImageUrl(imageSrc)}
            alt={`${title} logo`}
            className={imageFit === "contain" ? styles.imageContain : styles.image}
          />
        </motion.div>
      ) : (
        <div className={styles.imagePlaceholder} aria-hidden="true">
          <span>{title}</span>
        </div>
      )}
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.description}>{description}</p>
      <ul className={styles.skills}>
        {skills.map((skill, id) => (
          <li key={id} className={styles.skill}>
            {skill}
          </li>
        ))}
      </ul>
      <div className={styles.links}>
        {source && (
          <a href={source} target="_blank" rel="noreferrer" className={styles.link}>
            Source
          </a>
        )}
        {demo && (
          <a href={demo} target="_blank" rel="noreferrer" className={styles.link}>
            Live
          </a>
        )}
        {poster && (
          <a href={getImageUrl(poster)} target="_blank" rel="noreferrer" className={styles.link}>
            Poster
          </a>
        )}
      </div>
    </motion.div>
  );
};
