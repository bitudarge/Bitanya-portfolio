import { useEffect, useState } from "react";
import styles from "./Footer.module.css";
import { RevealHeading } from "../motion/RevealHeading";

const EMAIL = "bitanyadarge@gmail.com";

const LINKS = [
  { label: "LinkedIn", href: "https://linkedin.com/in/bitanya-darge" },
  { label: "GitHub", href: "https://github.com/bitudarge" },
];

export function Footer() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(id);
  }, [copied]);

  const copy = () =>
    navigator.clipboard
      ?.writeText(EMAIL)
      .then(() => setCopied(true))
      .catch(() => {});

  return (
    <footer id="contact" className={styles.footer}>
      <div className={styles.morph} data-morph-slot="contact" aria-hidden="true" />
      <RevealHeading className={styles.heading}>Say hello</RevealHeading>
      <a className={styles.cta} href={`mailto:${EMAIL}`}>
        {EMAIL}
      </a>
      <ul className={styles.links}>
        <li>
          <button type="button" className={`${styles.link} ${styles.copy}`} onClick={copy}>
            <span aria-live="polite">{copied ? "Copied" : "Copy email"}</span>
          </button>
        </li>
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
