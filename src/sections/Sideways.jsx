import styles from "./Sideways.module.css";
import history from "../data/history.json";
import { Cloud } from "./Cloud";

const TOOLS = [
  { label: "Languages", tools: ["Python", "SQL", "JavaScript"] },
  { label: "Data and ML", tools: ["pandas", "scikit-learn", "NumPy", "Jupyter"] },
  { label: "Dashboards", tools: ["Power BI", "Tableau"] },
  { label: "Platforms", tools: ["Databricks", "React", "Git"] },
];

const ROLES = [...history].sort((a, b) => a.start.localeCompare(b.start));

const month = (value) => {
  const [y, m] = value.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleString("en-US", { month: "short", year: "numeric" });
};

export function Sideways({ onGo }) {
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

          <div data-panel data-bg="#cfe6f8" id="home" className={`${styles.panel} ${styles.home}`}>
            <i className="perch" data-perch data-size="128" data-sweep="0.2" style={{ left: "50%", top: "29%" }} />
            <h1>Hi, I’m Bitanya</h1>
            <a className="pill" href="#projects" onClick={onGo}>
              View projects
            </a>
          </div>

          <div data-panel data-bg="#e4f1fb" id="about" className={`${styles.panel} ${styles.about}`}>
            <h2 className="heading">About</h2>
            <p className={styles.lede}>
              I just graduated from Augustana College with a degree in data science and neuroscience. I like
              taking something messy and making it useful to the people who need it.
            </p>
            <div className={styles.text}>
              <p>
                As a data analyst at John Deere, I automated a manual part-number lookup with SQL and
                Databricks, which cut search time by <b className={styles.pink}>80%</b>. At Augustana’s
                Institutional Research office, I built a model that predicts student outcomes with{" "}
                <b className={styles.yellow}>85%</b> accuracy, so staff could reach students who needed support
                earlier.
              </p>
              <p>
                I founded Augustana’s Data Analytics Club and grew it to about{" "}
                <b className={styles.pink}>140</b> members before handing it to a new board. I was also an RA
                for <b className={styles.yellow}>96</b> residents. The work I like most sits where data,
                products and people meet.
              </p>
            </div>
            <dl className={styles.tools}>
              {TOOLS.map(({ label, tools }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{tools.join(", ")}</dd>
                </div>
              ))}
            </dl>
            <i className="perch" data-perch data-size="92" data-yaw="-0.5" style={{ left: "46%", top: "21%" }} />
          </div>

          <div data-panel data-bg="#f3f9fd" id="experience" className={`${styles.panel} ${styles.experience}`}>
            <h2 className="heading">Experience</h2>
            <svg data-route className={styles.route} aria-hidden="true">
              <defs>
                <clipPath id="flown">
                  <rect data-flown height="100%" />
                </clipPath>
              </defs>
              <path className={styles.ahead} />
              <path className={styles.flown} clipPath="url(#flown)" />
            </svg>
            <ol className={styles.roles}>
              {ROLES.map(({ id, org, role, start, end }) => (
                <li key={id} data-stop>
                  <div>
                    <h3>{org}</h3>
                    <p>{role}</p>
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
