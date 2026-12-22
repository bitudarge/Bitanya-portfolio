import { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence } from "framer-motion";
import styles from "./Projects.module.css";
import { RevealHeading } from "../motion/RevealHeading";
import { ProjectCard } from "./ProjectCard";
import projects from "../../data/projects.json";

const FILTERS = [
  { kind: null, label: "All" },
  { kind: "app", label: "Apps" },
  { kind: "data", label: "Data" },
];

export const Projects = () => {
  const [kind, setKind] = useState(null);
  const shown = kind ? projects.filter((p) => p.kind === kind) : projects;

  // Filtering changes the page height, so the pinned section below has to be
  // measured again.
  const lastKind = useRef(kind);
  useEffect(() => {
    if (lastKind.current === kind) return;
    lastKind.current = kind;
    ScrollTrigger.refresh();
  }, [kind]);

  return (
    <section className={styles.container} id="projects">
      <div className={styles.head}>
        <RevealHeading className={styles.title}>Projects</RevealHeading>
        <div className={styles.filters} role="group" aria-label="Filter projects">
          {FILTERS.map((f) => (
            <button
              key={f.label}
              type="button"
              className={styles.filter}
              aria-pressed={kind === f.kind}
              onClick={() => setKind(f.kind)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.frame}>
        <div className={styles.grid} data-all={kind ? undefined : ""}>
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((proj, idx) => (
              <ProjectCard key={proj.title} project={proj} index={idx % 3} />
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
