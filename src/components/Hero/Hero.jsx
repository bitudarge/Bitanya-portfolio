import { motion, useReducedMotion } from "framer-motion";
import styles from "./Hero.module.css";

const ease = [0.22, 1, 0.36, 1];

export const Hero = () => {
  const reduced = useReducedMotion();
  const rise = (delay) => ({
    initial: reduced ? false : { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease },
  });

  return (
    <section id="home" className={styles.container}>
      <div className={styles.text}>
        <motion.h1 className={styles.name} {...rise(0.05)}>
          Hi, I&rsquo;m Bitanya.
        </motion.h1>
        <motion.p className={styles.lede} {...rise(0.15)}>
          I&rsquo;m a data analyst at John Deere and I study data science and neuroscience at
          Augustana College. I like building things people actually use.
        </motion.p>
        <motion.div className={styles.actions} {...rise(0.25)}>
          <a className={styles.primary} href="#projects">
            See my work
          </a>
          <a className={styles.secondary} href="/Bitanya_Darge_Resume.pdf" target="_blank" rel="noreferrer">
            Résumé
          </a>
        </motion.div>
      </div>

      <motion.figure
        className={styles.portrait}
        initial={reduced ? false : { opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, delay: 0.1, ease }}
      >
        <img src="/assets/connect/bitanya.jpg" alt="Bitanya Darge" width="480" height="480" />
      </motion.figure>
    </section>
  );
};
