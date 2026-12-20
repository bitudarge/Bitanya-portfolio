import styles from "./About.module.css";
import { RevealHeading } from "../motion/RevealHeading";
import { ScrubText } from "../motion/ScrubText";
import { CountUp } from "../motion/CountUp";

const toolGroups = [
  { label: "Languages", tools: ["Python", "SQL", "JavaScript"] },
  { label: "Data and ML", tools: ["pandas", "scikit-learn", "NumPy", "Jupyter"] },
  { label: "Dashboards", tools: ["Power BI", "Tableau"] },
  { label: "Platforms", tools: ["Databricks", "React", "Git"] },
];

export const About = () => {
  return (
    <section className={styles.container} id="about">
      <div className={styles.side}>
        <RevealHeading className={styles.title}>About</RevealHeading>
        <div className={styles.morph} data-morph-slot="about" aria-hidden="true" />
      </div>

      <div className={styles.body}>
        <ScrubText>
          <p className={styles.lede}>
            I just graduated from Augustana College with a degree in data science and
            neuroscience. I like taking something messy and making it useful to the people who
            need it.
          </p>

          <p className={styles.para}>
            As a data analyst at John Deere, I automated a manual part-number lookup with SQL and
            Databricks, which cut search time by <CountUp className={styles.num} to={80} suffix="%" />.
            At Augustana&rsquo;s Institutional Research office, I built a model that predicts
            student outcomes with <CountUp className={styles.num} to={85} suffix="%" /> accuracy, so
            staff could reach students who needed support earlier.
          </p>

          <p className={styles.para}>
            I founded Augustana&rsquo;s Data Analytics Club and grew it to about{" "}
            <CountUp className={styles.num} to={140} /> members before handing it to a new board.
            I was also an RA for <CountUp className={styles.num} to={96} /> residents. The work I
            like most sits where data, products and people meet.
          </p>
        </ScrubText>

        <div className={styles.tools}>
          <h3 className={styles.toolsHeading}>Tools I use</h3>
          <dl className={styles.toolGroups}>
            {toolGroups.map(({ label, tools }) => (
              <div key={label} className={styles.toolGroup}>
                <dt>{label}</dt>
                <dd>
                  <ul className={styles.toolList}>
                    {tools.map((tool) => (
                      <li key={tool}>{tool}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
};
