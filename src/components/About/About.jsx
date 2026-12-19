import React from "react";
import { motion } from "framer-motion";
import styles from "./About.module.css";
import { RevealHeading } from "../motion/RevealHeading";
import { ScrubText } from "../motion/ScrubText";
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
  "Git/GitHub",
  "Jupyter",
];

const listVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export const About = () => {
  return (
    <section className={styles.container} id="about">
      <RevealHeading className={styles.title}>About Me</RevealHeading>

      <ScrubText>

        <p className={styles.lede}>
          I&rsquo;m a <span className="text-accent">Data Science</span> and{" "}
          <span className="text-accent">Neuroscience</span> student at Augustana College,
          and I love building things that turn messy data into clear decisions.
        </p>

        <p className={styles.lede}>
          Right now I&rsquo;m a part-time student <span className="text-accent">Data Analyst</span>{" "}
          at <span className="text-accent">John Deere</span>, where I centralize product
          data and build dashboards that cut resolution time by{" "}
          <CountUp className="text-accent" to={80} suffix="%" />. I also work as a{" "}
          <span className="text-accent">Data Science Intern</span>, where I built a
          predictive model with <CountUp className="text-accent" to={85} suffix="%" />{" "}
          <span className="text-accent">accuracy</span> to flag
          at-risk students early.
        </p>

        <p className={styles.lede}>
          Outside of work I founded and lead the{" "}
          <span className="text-accent">Data Analytics Club</span> (
          <CountUp className="text-accent" to={100} suffix="+" /> members), and mentored{" "}
          <CountUp className="text-accent" to={90} suffix="+" /> residents as an RA. I&rsquo;m drawn to
          the space where data, product, and people meet, and I like projects where I get
          to build something real and watch it get used.
        </p>
      </ScrubText>

      <motion.div
        className={styles.techBlock}
        initial={{ opacity: 0, y: 48 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        <h3 className={styles.techHeading}>
          Technologies I&rsquo;m <span className="text-accent">currently using</span>
        </h3>

        <motion.ul
          className={styles.techGrid}
          variants={listVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
        >
          {technologies.map((tech) => (
            <motion.li key={tech} className={styles.techItem} variants={itemVariants}>
              {tech}
            </motion.li>
          ))}
        </motion.ul>
      </motion.div>
    </section>
  );
};
