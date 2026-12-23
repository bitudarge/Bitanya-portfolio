import styles from "./Sideways.module.css";
import history from "../data/history.json";
import { Cloud } from "./Cloud";
import { Typewriter } from "./Typewriter";
import { getImageUrl } from "../utils";

const TOOLS = "Python, SQL, JavaScript, pandas, scikit-learn, Power BI, Tableau, Databricks, React";

const FACTS = [
  ["80%", "less time finding part numbers at John Deere"],
  ["85%", "accuracy predicting student outcomes at Augustana"],
  ["140", "members in the Data Analytics Club I founded"],
];

const ROLES = [...history].sort((a, b) => a.start.localeCompare(b.start));

// Left in vw, top in %, width in vw.
const PARTING = [
  ["puff-2", -8, 24, 30],
  ["puff-4", 14, 34, 32],
  ["puff-1", 40, 28, 34],
  ["puff-3", 68, 32, 32],
  ["puff-4", 2, 56, 34],
  ["puff-3", 30, 54, 36],
  ["puff-2", 58, 58, 36],
];

const month = (value) => {
  const [y, m] = value.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleString("en-US", { month: "short", year: "numeric" });
};

export function Sideways({ plain, loading }) {
  return (
    <section data-sideways className={styles.sideways}>
      <div data-inner className={styles.inner}>
        <div data-track className={styles.track}>
          <Cloud name="puff-1" depth={0.3} style={{ left: "-16vw", top: "56%", width: "max(56vw, 460px)" }} />
          <Cloud name="puff-3" depth={0.18} style={{ left: "60vw", top: "52%", width: "max(64vw, 520px)" }} />
          <Cloud name="wisp-2" depth={0.5} style={{ left: "64vw", top: "8%", width: "max(30vw, 260px)" }} />
          <Cloud name="wisp-1" depth={0.55} style={{ left: "2vw", top: "14%", width: "max(24vw, 220px)" }} />
          <Cloud name="puff-2" depth={0.35} style={{ left: "170vw", top: "66%", width: "max(48vw, 400px)" }} />
          <Cloud name="wisp-2" depth={0.5} style={{ left: "190vw", top: "4%", width: "max(34vw, 300px)" }} />
          <Cloud name="puff-4" depth={0.3} style={{ left: "300vw", top: "64%", width: "max(52vw, 420px)" }} />
          <Cloud name="wisp-1" depth={0.45} style={{ left: "300vw", top: "6%", width: "max(30vw, 280px)" }} />

          {PARTING.map(([name, left, top, width]) => (
            <Cloud
              key={`${left} ${top}`}
              name={name}
              depth={0.2}
              part
              style={{ left: `${left}vw`, top: `${top}%`, width: `max(${width}vw, ${width * 9}px)` }}
            />
          ))}

          <div data-panel data-bg="#cfe6f8" id="home" className={`${styles.panel} ${styles.home}`}>
            <i className="perch" data-perch data-chase data-spark="0.5" data-size="120" data-sweep="0.2" style={{ left: "50%", top: "29%" }} />
            <h1 data-clear>Hi, I’m Bitanya</h1>
            <Typewriter still={plain} waiting={loading} />
          </div>

          <div data-panel data-bg="#e4f1fb" id="about" className={`${styles.panel} ${styles.about}`}>
            <h2 className="heading">About</h2>
            <div className={styles.portrait}>
              <img src={getImageUrl("connect/bitanya.jpg")} alt="Bitanya Darge" width="480" height="480" />
              <Cloud name="puff-2" style={{ left: "-14%", bottom: "-17%", width: "128%", zIndex: 1 }} />
            </div>
            <div className={styles.text}>
              <p className={styles.lede}>
                I just graduated from Augustana College in data science and neuroscience.
              </p>
              <ul className={styles.facts}>
                {FACTS.map(([number, label]) => (
                  <li key={number}>
                    <b>{number}</b>
                    <span>{label}</span>
                  </li>
                ))}
              </ul>
              <p className={styles.tools}>{TOOLS}</p>
            </div>
            <i className="perch" data-perch data-size="92" data-yaw="-0.5" style={{ left: "var(--perch-x)", top: "24%" }} />
          </div>

          <div data-panel data-bg="#f3f9fd" id="experience" className={`${styles.panel} ${styles.experience}`}>
            <h2 className="heading">Experience</h2>
            <ol className={styles.roles}>
              {ROLES.map(({ id, org, role, start, end }) => (
                <li key={id} data-stop>
                  <div>
                    <h3>{role}</h3>
                    <p className={styles.org}>{org}</p>
                    <p className={styles.dates}>
                      {month(start)} – {month(end)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
