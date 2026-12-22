import styles from "./Photos.module.css";
import story from "../data/involvementStory.json";
import { getImageUrl } from "../utils";
import { Cloud } from "./Cloud";

// Left, top and width in vw on wide screens, then depth.
const SPOTS = [
  [5, 2, 35, 0.5],
  [57, 10, 27, 0.2],
  [14, 37, 23, 0.15],
  [48, 42, 38, 0.55],
  [4, 65, 30, 0.4],
  [43, 81, 18, 0.15],
  [71, 78, 21, 0.45],
  [16, 96, 20, 0.6],
];

export function Photos({ onOpen }) {
  return (
    <section id="involvement" data-bg="#d6eaf9" className={styles.photos}>
      <h2 className="heading">Involvement</h2>
      <div className={styles.sky}>
        <Cloud name="puff-2" float="0.8" front style={{ left: "26vw", top: "20vw", width: "max(34vw, 240px)" }} />
        <Cloud name="puff-4" float="0.2" style={{ left: "62vw", top: "26vw", width: "46vw" }} />
        <Cloud name="puff-3" float="0.25" style={{ left: "-20vw", top: "46vw", width: "60vw" }} />
        <Cloud name="wisp-2" float="0.9" front style={{ left: "66vw", top: "68vw", width: "max(32vw, 220px)" }} />
        <Cloud name="puff-1" float="0.7" front style={{ left: "-12vw", top: "86vw", width: "max(34vw, 240px)" }} />
        <Cloud name="puff-4" float="0.2" style={{ left: "34vw", top: "98vw", width: "60vw" }} />
        <ul>
          {story.map((item, i) => {
            const [left, top, width, depth] = SPOTS[i];
            return (
              <li
                key={item.title}
                data-float={depth}
                style={{ "--left": `${left}vw`, "--top": `${top}vw`, "--width": `${width}vw` }}
              >
                <button type="button" onClick={() => onOpen(item)}>
                  <img src={getImageUrl(item.src)} alt="" loading="lazy" />
                  <span>{item.title}</span>
                </button>
                {i % 2 === 0 && (
                  <i className="perch" data-perch data-size="84" data-yaw="-0.5" style={{ right: "-6%", top: "8%" }} />
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
