import { motion, useReducedMotion } from "framer-motion";
import styles from "./Involvement.module.css";
import { RevealHeading } from "../motion/RevealHeading";
import story from "../../data/involvementStory.json";
import { getImageUrl } from "../../utils";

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
            initial={reduced ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            {item.src && (
              <img
                className={styles.photo}
                src={getImageUrl(item.src)}
                alt={item.title}
                loading="lazy"
              />
            )}
            <div className={styles.text}>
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
            </div>
          </motion.li>
        ))}
      </ol>
    </section>
  );
};
