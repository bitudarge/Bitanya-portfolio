import styles from "./Photos.module.css";
import story from "../data/involvementStory.json";
import { getImageUrl } from "../utils";

export function Photos({ onOpen }) {
  return (
    <section id="involvement" data-bg="#f4f1e8" className={styles.photos}>
      <h2 className={styles.title}>Involvement</h2>
      <i className={styles.perch} data-perch data-size="120" data-yaw="-0.6" aria-hidden="true" />
      <ul data-pile className={styles.pile}>
        {story.map((item) => (
          <li key={item.title} data-photo>
            <button type="button" onClick={() => onOpen(item)}>
              <img src={getImageUrl(item.src)} alt="" loading="lazy" draggable="false" />
              <span>{item.title}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
