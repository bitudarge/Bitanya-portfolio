import styles from "./Projects.module.css";
import projects from "../data/projects.json";
import { getImageUrl } from "../utils";
import { storyId } from "../place";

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
      <div className={styles.grid}>
        {projects.map((project) => {
          const links = linksOf(project);
          return (
            <article key={project.title} id={project.story && storyId(project.story)} data-host>
              <i className={`perch ${styles.perch}`} data-perch data-size="76" data-yaw="-0.4" />
              <a
                className={styles.picture}
                href={links[0].href}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={-1}
                aria-hidden="true"
              >
                <img src={getImageUrl(project.imageSrc)} alt="" loading="lazy" />
              </a>
              <h3>{project.title}</h3>
              <p>{project.description}</p>
              <p className={styles.skills}>{project.skills.join(", ")}</p>
              <div className={styles.links}>
                {links.map(({ href, label }) => (
                  <a
                    key={href}
                    href={href}
                    aria-label={`${label}: ${project.title}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="mark">{label}</span>
                  </a>
                ))}
                {project.story && (
                  <a href={project.story} aria-label={`Read the story: ${project.title}`}>
                    <span className="mark">Read the story</span>&nbsp;↗
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
