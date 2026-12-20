import { motion, useReducedMotion } from "framer-motion";
import styles from "./Experience.module.css";
import { RevealHeading } from "../motion/RevealHeading";
import history from "../../data/history.json";

function formatRange(start, end) {
  const fmt = (s) => {
    const [y, m] = s.split("-");
    return new Date(Number(y), Number(m ?? 1) - 1, 1).toLocaleString("en-US", {
      month: "short",
      year: "numeric",
    });
  };
  return `${fmt(start)} – ${end && end.toLowerCase() !== "present" ? fmt(end) : "Present"}`;
}

// Wraps figures like "80%", "50,000+" or "300+" so they stand out.
function withNumbers(text) {
  return text.split(/(\d+(?:[,.]\d+)*\+?%?)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className={styles.num}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}

export const Experience = () => {
  const reduced = useReducedMotion();

  return (
    <section className={styles.container} id="experience">
      <RevealHeading className={styles.title}>Experience</RevealHeading>

      <ol className={styles.list}>
        {history.map((item) => (
          <motion.li
            key={item.id}
            className={styles.item}
            initial={reduced ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className={styles.range}>{formatRange(item.start, item.end)}</span>
            <div>
              <h3 className={styles.role}>{item.role}</h3>
              <p className={styles.org}>{item.org}</p>
              <p className={styles.summary}>{withNumbers(item.summary)}</p>
              {item.bullets?.length > 0 && (
                <ul className={styles.bullets}>
                  {item.bullets.map((b) => (
                    <li key={b}>{withNumbers(b)}</li>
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
