import styles from "./Photos.module.css";
import story from "../data/involvementStory.json";
import { getImageUrl } from "../utils";
import { storyId } from "../place";
import { Cloud } from "./Cloud";

// One per story: its column, width in % of that column, the side it leans to,
// then how far it drifts. The last four swap sides to keep IBM TechXchange and
// Chicago Data Night, where the outfit is the same, well apart.
const SPOTS = [
  [0, 100, "start", 0.35],
  [1, 74, "end", 0.15],
  [0, 64, "end", 0.12],
  [1, 100, "start", 0.4],
  [1, 62, "end", 0.3],
  [0, 88, "start", 0.12],
  [1, 70, "start", 0.35],
  [0, 100, "start", 0.25],
];

const COLUMNS = [0, 1].map((side) => story.map((item, i) => ({ item, i })).filter(({ i }) => SPOTS[i][0] === side));

export function Photos() {
  return (
    <section id="involvement" data-bg="#d6eaf9" className={styles.photos}>
      <Cloud name="puff-4" float="0.2" style={{ right: "-10%", top: "12%", width: "46%" }} />
      <Cloud name="puff-3" float="0.25" style={{ left: "-18%", top: "34%", width: "58%" }} />
      <Cloud name="puff-2" float="0.4" style={{ right: "-14%", top: "56%", width: "52%" }} />
      <Cloud name="puff-1" float="0.3" style={{ left: "-10%", top: "80%", width: "56%" }} />
      <h2 className="heading">Involvement</h2>
      <div className={styles.columns}>
        {COLUMNS.map((column, side) => (
          <ul key={side}>
            {column.map(({ item, i }) => {
              const [, width, lean, depth] = SPOTS[i];
              return (
                <li key={item.title} id={item.link && storyId(item.link.href)} data-float={depth} data-host style={{ "--width": `${width}%`, alignSelf: lean, order: i }}>
                  <i className="perch" data-perch data-size="84" data-yaw="-0.5" style={{ right: "10%", top: "-12px" }} />
                  <img src={getImageUrl(item.src)} alt="" width={item.size[0]} height={item.size[1]} loading="lazy" />
                  <div className={styles.note}>
                    <h3>{item.title}</h3>
                    {item.when && <p className={styles.role}>{item.when}</p>}
                    <p>{item.body}</p>
                    {item.link && (
                      <a href={item.link.href} aria-label={`Read the story: ${item.title}`}>
                        <span className="mark">Read the story</span>&nbsp;↗
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        ))}
      </div>
    </section>
  );
}
