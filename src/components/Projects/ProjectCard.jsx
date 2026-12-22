import { forwardRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import styles from "./ProjectCard.module.css";
import { getImageUrl } from "../../utils";

// The ref lets AnimatePresence lift a filtered-out card from the layout.
export const ProjectCard = forwardRef(function ProjectCard({
  project: { title, imageSrc, imageFit, imagePosition, description, skills, demo, source, poster },
  index = 0,
}, ref) {
  const reduced = useReducedMotion();
  const links = [
    demo && { label: "Live", href: demo },
    source && { label: "Code", href: source },
    poster && { label: "Poster", href: getImageUrl(poster) },
  ].filter(Boolean);

  return (
    <motion.article
      ref={ref}
      layout={reduced ? false : "position"}
      className={styles.container}
      initial={reduced ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: 0.7,
        delay: reduced ? 0 : index * 0.08,
        ease: [0.22, 1, 0.36, 1],
        layout: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
      }}
    >
      <a
        className={styles.imageWrap}
        href={links[0]?.href}
        target="_blank"
        rel="noreferrer"
        tabIndex={-1}
        aria-hidden="true"
      >
        <img
          src={getImageUrl(imageSrc)}
          alt=""
          loading="lazy"
          style={{ objectPosition: imagePosition }}
          className={imageFit === "contain" ? styles.imageContain : styles.image}
        />
      </a>
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.description}>{description}</p>
      <ul className={styles.skills} aria-label="Tools">
        {skills.map((skill) => (
          <li key={skill}>{skill}</li>
        ))}
      </ul>
      <div className={styles.links}>
        {links.map((l) => (
          <a key={l.label} href={l.href} target="_blank" rel="noreferrer" className={styles.link}>
            {l.label} <span aria-hidden="true">↗</span>
          </a>
        ))}
      </div>
    </motion.article>
  );
});
