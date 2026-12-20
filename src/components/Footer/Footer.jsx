import styles from "./Footer.module.css";
import { RevealHeading } from "../motion/RevealHeading";

const EMAIL = "bitanyadarge@gmail.com";

const LINKS = [
  { label: "LinkedIn", href: "https://linkedin.com/in/bitanya-darge-8260b02b2/" },
  { label: "GitHub", href: "https://github.com/bitudarge" },
];

export function Footer() {
  return (
    <footer id="contact" className={styles.footer}>
      <div className={styles.morph} data-morph-slot="contact" aria-hidden="true" />
      <RevealHeading className={styles.heading}>Say hello</RevealHeading>
      <a className={styles.cta} href={`mailto:${EMAIL}`}>
        {EMAIL}
      </a>
      <ul className={styles.links}>
        {LINKS.map((link) => (
          <li key={link.label}>
            <a href={link.href} target="_blank" rel="noopener noreferrer" className={styles.link}>
              {link.label}
            </a>
          </li>
        ))}
      </ul>

      <p className={styles.fine}>© {new Date().getFullYear()} Bitanya Darge</p>
    </footer>
  );
}
