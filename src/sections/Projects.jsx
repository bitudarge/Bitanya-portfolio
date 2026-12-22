import { useState } from "react";
import styles from "./Projects.module.css";
import projects from "../data/projects.json";
import { getImageUrl } from "../utils";

const TYPES = ["Product • Reading", "Product • Campus", "Research • Machine learning", "Creative coding", "Analytics • Machine learning", "Data exploration", "Analytics • Tableau"];

export function Projects({ onOpen, onVisit }) {
  const [index, setIndex] = useState(0);
  const active = projects[index];
  function choose(i, fly = false) {
    setIndex(i);
    if (fly) onVisit(document.getElementById("project-preview"));
  }

  return (
    <section data-panel id="projects" data-bg="#e9ecdf" className={styles.projects} onPointerLeave={() => onVisit(null)}>
      <div className={styles.names}>
        <h2 className={styles.title}>Selected work.</h2>
        <ul aria-label="Choose a project">
          {projects.map((p,i) => (
            <li key={p.title}>
              <button type="button" className={index === i ? styles.on : ""} aria-pressed={index === i}
                onClick={() => choose(i,true)}
                onPointerEnter={(e) => e.pointerType === "mouse" && choose(i,true)}
                onFocus={() => choose(i)}>{p.title}<span aria-hidden="true">↗</span></button>
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.display}>
        <div className={styles.preview} id="project-preview">
          <button type="button" className={styles.imageButton} onClick={() => onOpen(active)} aria-label={`Open ${active.title} project details`}>
            <img key={active.title} src={getImageUrl(active.imageSrc)} alt={`${active.title} project preview`} loading="eager" />
            <span className={styles.open} aria-hidden="true">↗</span>
          </button>
        </div>
        <div className={styles.details} aria-live="polite">
          <div className={styles.meta}><span>{TYPES[index]}</span><span>{String(index+1).padStart(2,"0")} / {String(projects.length).padStart(2,"0")}</span></div>
          <h3>{active.title}</h3>
          <p>{active.description}</p>
          <div className={styles.actions}><button type="button" onClick={() => onOpen(active)}>View project <span aria-hidden="true">↗</span></button>
          {active.demo && <a href={active.demo} target="_blank" rel="noopener noreferrer">Live demo <span aria-hidden="true">↗</span></a>}
          {!active.demo && active.source && <a href={active.source} target="_blank" rel="noopener noreferrer">{active.source.includes("tableau") ? "Dashboard" : "Source code"} <span aria-hidden="true">↗</span></a>}</div>
        </div>
      </div>
      <i className={styles.perch} data-perch data-size="120" data-yaw="-0.5" aria-hidden="true"/>
    </section>
  );
}
