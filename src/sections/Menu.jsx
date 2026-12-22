import { useRef } from "react";
import styles from "./Menu.module.css";

const LINKS = [
  ["#projects", "Work"],
  ["#about", "About"],
  ["#experience", "Experience"],
  ["#involvement", "Involvement"],
  ["#contact", "Contact"],
];

export function Menu({ onGo }) {
  const ref = useRef(null);
  const close = () => ref.current.close();
  return (
    <>
      <header className={styles.header}>
        <a className={styles.name} href="#home" onClick={onGo}>
          Bitanya Darge
        </a>
        <div className={styles.headerRight}><nav className={styles.direct} aria-label="Quick navigation"><a href="#projects" onClick={onGo}>Work</a><a href="#about" onClick={onGo}>About</a><a href="/journal">Journal</a><a href="#contact" onClick={onGo}>Contact</a></nav><button type="button" className={styles.toggle} onClick={() => ref.current.showModal()} aria-label="Open full menu">Menu</button></div>
        <div className={styles.progress} aria-hidden="true"><i data-progress /></div>
      </header>
      <dialog
        ref={ref}
        className={styles.panel}
        aria-label="Menu"
        data-lenis-prevent
        onClick={(e) => e.target === ref.current && close()}
      >
        <nav className={styles.nav}>
          <button type="button" className={styles.close} onClick={close}>
            Close
          </button>
          <ul>
            {LINKS.map(([href, label]) => (
              <li key={href}>
                <a
                  href={href}
                  onClick={(e) => {
                    close();
                    onGo(e);
                  }}
                >
                  {label}
                </a>
              </li>
            ))}
            <li className={styles.page}>
              <a href="/journal">Journal</a>
            </li>
          </ul>
        </nav>
      </dialog>
    </>
  );
}
