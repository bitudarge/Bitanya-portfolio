import styles from "./About.module.css";
import { RevealHeading } from "../motion/RevealHeading";
import { CountUp } from "../motion/CountUp";

const technologies = [
  "Python",
  "SQL",
  "scikit-learn",
  "pandas",
  "Power BI",
  "Tableau",
  "Databricks",
  "React",
  "Git",
  "Jupyter",
];

export const About = () => {
  return (
    <section className={styles.container} id="about">
      <div className={styles.side}>
        <RevealHeading className={styles.title}>About</RevealHeading>
        <div className={styles.morph} data-morph-slot="about" aria-hidden="true" />
      </div>

      <div className={styles.body}>
        <p className={styles.lede}>
          I study data science and neuroscience at Augustana College. I&rsquo;m happiest when
          I&rsquo;m taking something messy and making it useful to the people who need it.
        </p>

        <p className={styles.para}>
          At John Deere I built dashboards to replace a manual lookup process that support reps
          relied on, which cut their resolution time by{" "}
          <CountUp className={styles.num} to={80} suffix="%" />. Last summer I interned with
          Augustana&rsquo;s Institutional Research office and built a model that flags students
          who might be at risk of leaving, with <CountUp className={styles.num} to={85} suffix="%" />{" "}
          accuracy.
        </p>

        <p className={styles.para}>
          I started Augustana&rsquo;s Data Analytics Club and ran it until this fall, when I handed
          it to a new board with about <CountUp className={styles.num} to={140} /> members. I was
          also an RA for <CountUp className={styles.num} to={96} /> residents. Most of what I like
          sits where data, products and people meet.
        </p>

        <div className={styles.tools}>
          <h3 className={styles.toolsHeading}>Tools I use</h3>
          <ul className={styles.toolList}>
            {technologies.map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
