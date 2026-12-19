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
          <ProjectCard key={proj.title} project={proj} index={idx % 3} />
        ))}
      </div>
    </section>
  );
};
