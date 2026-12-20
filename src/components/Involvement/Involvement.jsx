import { motion, useReducedMotion } from "framer-motion";
import styles from "./Involvement.module.css";
import { RevealHeading } from "../motion/RevealHeading";
import story from "../../data/involvementStory.json";
import { getImageUrl } from "../../utils";

const EASE = [0.22, 1, 0.36, 1];

const mask = {
  hidden: { clipPath: "inset(100% 0% 0% 0%)" },
  visible: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 1.1, ease: EASE } },
};

const photo = {
  hidden: { scale: 1.15 },
  visible: { scale: 1, transition: { duration: 1.4, ease: EASE } },
};

const text = (delay) => ({
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE, delay } },
});

const textAfterPhoto = text(0.35);
const textAlone = text(0);

export const Involvement = () => {
  const reduced = useReducedMotion();

  return (
    <section className={styles.container} id="involvement">
      <RevealHeading className={styles.title}>Involvement</RevealHeading>

      <ol className={styles.list}>
        {story.map((item) => (
          <motion.li
            key={item.title}
            className={item.src ? styles.item : styles.textItem}
            initial={reduced ? false : "hidden"}
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
          >
            {item.src && (
              <motion.div className={styles.photoMask} variants={mask}>
                <motion.img
                  className={styles.photo}
                  src={getImageUrl(item.src)}
                  alt={item.title}
                  loading="lazy"
                  variants={photo}
                />
              </motion.div>
            )}
            <motion.div className={styles.text} variants={item.src ? textAfterPhoto : textAlone}>
              <h3 className={styles.itemTitle}>{item.title}</h3>
              {item.when && <p className={styles.when}>{item.when}</p>}
              {item.body && <p className={styles.body}>{item.body}</p>}
              {item.roles && (
                <ul className={styles.roles}>
                  {item.roles.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              )}
            </motion.div>
          </motion.li>
        ))}
      </ol>
    </section>
  );
};
