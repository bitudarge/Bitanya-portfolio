import { useRef } from "react";
import styles from "./Menu.module.css";

const LINKS = [
  ["#about", "About"],
  ["#experience", "Experience"],
  ["#projects", "Projects"],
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
        <button type="button" className={styles.toggle} onClick={() => ref.current.showModal()}>
          Menu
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
