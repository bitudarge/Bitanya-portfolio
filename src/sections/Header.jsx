import { useRef } from "react";
import styles from "./Header.module.css";

const LINKS = [
  ["#about", "About"],
  ["#experience", "Experience"],
  ["#projects", "Projects"],
  ["#involvement", "Involvement"],
];

export function Header({ onGo }) {
  const ref = useRef(null);
  const close = () => ref.current.close();
  const list = (onLink) => (
    <ul>
      {LINKS.map(([href, label]) => (
        <li key={href}>
          <a href={href} onClick={onLink}>
            <span className="mark">{label}</span>
          </a>
        </li>
      ))}
      <li>
        <a href="/journal">
          <span className="mark">Journal</span>
        </a>
      </li>
    </ul>
  );
  return (
    <>
      <header className={styles.header}>
        <a className={styles.name} href="#home" onClick={onGo}>
          Bitanya Darge
        </a>
        <nav className={styles.links} aria-label="Main">
          {list(onGo)}
        </nav>
        <button type="button" className={styles.toggle} aria-label="Menu" onClick={() => ref.current.showModal()}>
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 7h18M3 12h18M3 17h18" />
          </svg>
        </button>
      </header>
      <dialog
        ref={ref}
        className={styles.panel}
        aria-label="Menu"
        data-lenis-prevent
        onClick={(e) => e.target === ref.current && close()}
      >
        <nav className={styles.nav}>
          <button type="button" className={styles.toggle} aria-label="Close" onClick={close}>
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
          {list((e) => {
            close();
            onGo(e);
          })}
        </nav>
      </dialog>
    </>
  );
}
