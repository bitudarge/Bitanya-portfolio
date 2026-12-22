import { useState } from "react";
import styles from "./Projects.module.css";
import projects from "../data/projects.json";
import { getImageUrl } from "../utils";

const ROWS = [projects.slice(0, 2), projects.slice(2, 5), projects.slice(5)];

export function Projects({ onOpen, onVisit }) {
  const [active, setActive] = useState(null);

  const point = (project) => {
    setActive(project);
    onVisit(project ? document.getElementById(`cell-${projects.indexOf(project)}`) : null);
  };
  const handlers = (project) => ({
    onClick: () => onOpen(project),
    onPointerEnter: (e) => e.pointerType === "mouse" && point(project),
    onFocus: () => point(project),
    onBlur: () => point(null),
  });

  return (
    <section id="projects" data-bg="#ffd970" className={styles.projects} onPointerLeave={() => point(null)}>
      <div className={styles.names}>
        <h2 className={styles.title}>Projects</h2>
        <ul data-active={active ? "" : undefined}>
          {projects.map((p) => (
            <li key={p.title}>
              <button type="button" className={active === p ? styles.on : ""} {...handlers(p)}>
                {p.title}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.comb} data-active={active ? "" : undefined}>
        {ROWS.map((row, r) => (
          <div key={r} className={styles.row}>
            {row.map((p) => (
              <button
                key={p.title}
                id={`cell-${projects.indexOf(p)}`}
                type="button"
                tabIndex={-1}
                aria-hidden="true"
                className={`${styles.cell} ${active === p ? styles.on : ""}`}
                {...handlers(p)}
              >
                <img
                  src={getImageUrl(p.imageSrc)}
                  alt=""
                  loading="lazy"
                  style={p.imageFit === "contain" ? { objectFit: "contain", padding: "16%" } : undefined}
                />
              </button>
            ))}
          </div>
        ))}
        <i className={styles.perch} data-perch data-size="130" data-yaw="-0.5" aria-hidden="true" />
      </div>
    </section>
  );
}
