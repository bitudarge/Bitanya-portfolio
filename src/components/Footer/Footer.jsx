import styles from "./Footer.module.css";
import { RevealHeading } from "../motion/RevealHeading";

const EMAIL = "bitanyagetahunn@gmail.com";

const LINKS = [
  { label: "LinkedIn", href: "https://linkedin.com/in/bitanya-darge-8260b02b2/" },
  { label: "GitHub", href: "https://github.com/bitudarge" },
  { label: "Résumé", href: "/Bitanya_Darge_Resume.pdf" },
];

export function Footer() {
  return (
    <footer id="contact" className={styles.footer}>
      <RevealHeading className={styles.heading}>Say hello</RevealHeading>

      <div>
        <p className={styles.lede}>
          If you want to work together, or just want to talk about data, my inbox is open.
        </p>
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
      </div>

      <p className={styles.fine}>© {new Date().getFullYear()} Bitanya Darge</p>
    </footer>
  );
}
