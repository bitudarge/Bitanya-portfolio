import styles from "./Projects.module.css";
import projects from "../data/projects.json";
import { getImageUrl } from "../utils";

const linksOf = ({ demo, source, poster }) =>
  [
    demo && { href: demo, label: "Visit" },
    source && { href: source, label: source.includes("tableau") ? "Dashboard" : "Code" },
    poster && { href: getImageUrl(poster), label: "Poster" },
  ].filter(Boolean);

export function Projects() {
  return (
    <section id="projects" data-bg="#f8fbfe" className={styles.projects}>
      <h2 className="heading">Projects</h2>
      {projects.map((project) => (
        <article key={project.title} className={styles.project}>
          <div className={styles.picture} data-fit={project.imageFit}>
            <img src={getImageUrl(project.imageSrc)} alt="" loading="lazy" />
          </div>
          <div className={styles.text}>
            <i className={`perch ${styles.perch}`} data-perch data-size="88" data-yaw="-0.4" />
            <h3>{project.title}</h3>
            <p>{project.description}</p>
            <p className={styles.skills}>{project.skills.join(", ")}</p>
            <div className={styles.links}>
              {linksOf(project).map(({ href, label }, i) => (
                <a
                  key={href}
                  href={href}
                  className={i ? styles.link : "pill"}
                  aria-label={`${label}: ${project.title}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
