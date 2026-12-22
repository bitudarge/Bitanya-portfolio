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

// Months since year 0, so a role's bar can be placed by simple subtraction.
const month = (s) => {
  const [y, m] = s.split("-").map(Number);
  return y * 12 + (m ?? 1) - 1;
};
const today = new Date();
const endMonth = (s) =>
  s && s.toLowerCase() !== "present" ? month(s) : today.getFullYear() * 12 + today.getMonth();

const FIRST = Math.min(...history.map((h) => month(h.start)));
const LAST = Math.max(...history.map((h) => endMonth(h.end))) + 1;
const pct = (m) => `${((m - FIRST) / (LAST - FIRST)) * 100}%`;
const YEARS = [];
for (let y = Math.ceil(FIRST / 12); y * 12 < LAST; y++) YEARS.push(y);

export const Experience = () => {
  const reduced = useReducedMotion();

  return (
    <section className={styles.container} id="experience">
      <RevealHeading className={styles.title}>Experience</RevealHeading>

      <ol className={styles.list}>
        <li className={styles.axis} aria-hidden="true">
          {YEARS.map((y) => (
            <span key={y} className={styles.year} style={{ left: pct(y * 12) }}>
              {y}
            </span>
          ))}
        </li>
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
              <ul className={styles.tools} aria-label="Tools">
                {item.tools.map((tool) => (
                  <li key={tool}>{tool}</li>
                ))}
              </ul>
            </div>
            <div className={styles.track} aria-hidden="true">
              <motion.span
                className={styles.bar}
                style={{
                  left: pct(month(item.start)),
                  right: `calc(100% - ${pct(endMonth(item.end) + 1)})`,
                }}
                initial={reduced ? false : { scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.1, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
          </motion.li>
        ))}
      </ol>
    </section>
  );
};
