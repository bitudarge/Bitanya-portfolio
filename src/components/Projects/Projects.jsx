import styles from "./Projects.module.css";
import { RevealHeading } from "../motion/RevealHeading";
import { ProjectCard } from "./ProjectCard";
import projects from "../../data/projects.json";

export const Projects = () => {
  return (
    <section className={styles.container} id="projects">
      <RevealHeading className={styles.title}>Projects</RevealHeading>

      <div className={styles.grid}>
        {projects.map((proj, idx) => (
          <div className={styles.item} key={proj.title}>
            <ProjectCard project={proj} index={idx % 3} />
          </div>
        ))}
      </div>
    </section>
  );
};
