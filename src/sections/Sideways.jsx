import styles from "./Sideways.module.css";
import history from "../data/history.json";
import { HexGrid } from "./HexGrid";
import { Cloud } from "./Cloud";

const TOOLS = [
  { label: "Languages", tools: ["Python", "SQL", "JavaScript"] },
  { label: "Data and ML", tools: ["pandas", "scikit-learn", "NumPy", "Jupyter"] },
  { label: "Dashboards", tools: ["Power BI", "Tableau"] },
  { label: "Platforms", tools: ["Databricks", "React", "Git"] },
];

const month = (value) => {
  const [y, m] = value.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleString("en-US", { month: "short", year: "numeric" });
};

const job = (id) => history.find((j) => j.id === id);

const Perch = ({ size, yaw, style }) => (
  <i className={styles.perch} data-perch data-size={size} data-yaw={yaw} style={style} aria-hidden="true" />
);

function Job({ id, children, tools = true }) {
  const { org, role, start, end, tools: used } = job(id);
  return (
    <div className={styles.job}>
      <h3 className={styles.org}>{org}</h3>
      <p className={styles.role}>{role}</p>
      <p className={styles.dates}>
        {month(start)} – {month(end)}
      </p>
      {children && <p className={styles.text}>{children}</p>}
      {tools && <p className={styles.used}>{used.join(", ")}</p>}
    </div>
  );
}

export function Sideways() {
  return (
    <section data-sideways className={styles.sideways}>
      <div data-inner className={styles.inner}>
        <div data-track className={styles.track}>
          <Cloud depth={0.35} style={{ left: "52vw", top: "6%", width: "min(520px, 70vw)" }} />
          <Cloud depth={0.55} flip style={{ left: "4vw", top: "44%", width: "min(380px, 54vw)" }} />
          <Cloud depth={0.25} style={{ left: "150vw", top: "2%", width: "min(460px, 64vw)" }} />
          <Cloud depth={0.45} flip style={{ left: "214vw", top: "3%", width: "min(600px, 80vw)" }} />
          <Cloud depth={0.3} style={{ left: "290vw", top: "8%", width: "min(480px, 66vw)" }} />

          <div data-panel data-bg="#cfe8fb" id="home" className={`${styles.panel} ${styles.home}`}>
            <h1 data-name className={styles.name}>
              <span>
                Bitanya <br />
                Darge
              </span>
            </h1>
            <p className={styles.tagline}>Data analyst, builder and researcher.</p>
            <Perch size="290" yaw="-0.55" style={{ left: "var(--bee-x)", top: "var(--bee-y)" }} />
          </div>

          <div data-panel data-bg="#e2f2fd" id="about" className={styles.panel}>
            <div className={styles.lede}>
              <h2 className={styles.title}>About</h2>
              <p className={styles.big}>
                I just graduated from Augustana College with a degree in data science and neuroscience.
                I like taking something messy and making it useful to the people who need it.
              </p>
            </div>
            <div className={styles.tools}>
              <p className={styles.text}>
                The work I like most sits where data, products and people meet.
              </p>
              <dl>
                {TOOLS.map(({ label, tools }) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{tools.join(", ")}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <Perch size="170" yaw="-0.5" style={{ right: "calc(var(--pad) * 0.6)", top: "27%" }} />
          </div>

          <div data-panel data-bg="#ffefb8" id="experience" className={styles.panel}>
            <div className={styles.copy}>
              <h2 className={styles.title}>Experience</h2>
              <Job id="john-deere-2025">
                Automated a manual part-number lookup with SQL and Databricks, which cut search time by 80%.
              </Job>
            </div>
            <figure className={styles.figure}>
              <HexGrid
                id="deere-cells"
                className={styles.comb}
                rows={[3, 4, 3]}
                filled={2}
                drains
                label="Ten honeycomb cells, eight of them emptied"
              />
              <figcaption>
                <b data-number="deere-cells">80%</b> less search time
              </figcaption>
            </figure>
            <Perch size="150" yaw="-0.6" style={{ right: "calc(var(--pad) * 0.5)", top: "25%" }} />
          </div>

          <div data-panel data-bg="#ffe0e8" className={styles.panel}>
            <figure className={styles.figure}>
              <HexGrid
                id="research-cells"
                className={styles.comb}
                rows={Array(10).fill(10)}
                filled={85}
                label="One hundred honeycomb cells, eighty-five of them filled"
              />
              <figcaption>
                <b data-number="research-cells">85%</b> accuracy
              </figcaption>
            </figure>
            <div className={styles.copy}>
              <Job id="Data-intern">
                Built a model that predicts student outcomes with 85% accuracy, so staff could reach
                students who needed support earlier.
              </Job>
            </div>
            <Perch size="150" yaw="-0.7" style={{ right: "calc(var(--pad) * 0.7)", top: "25%" }} />
          </div>

          <div data-panel data-bg="#d6ecfc" className={`${styles.panel} ${styles.pair}`}>
            <div className={styles.copy}>
              <Job id="augustana-research-2025" />
            </div>
            <Perch size="190" yaw="0.5" style={{ left: "50%", top: "27%" }} />
            <div className={styles.copy}>
              <Job id="osl-2024" tools={false} />
            </div>
          </div>

          <div data-panel data-bg="#eef6e4" id="club" className={styles.panel}>
            <div data-members className={styles.members} role="img" aria-label="140 flowers, one for each club member" />
            <div className={styles.copy}>
              <h3 className={styles.org}>Data Analytics Club</h3>
              <p className={styles.role}>Founder and President</p>
              <p className={styles.text}>
                I founded Augustana’s Data Analytics Club and grew it to about 140 members before handing
                it to a new board. I was also an RA for 96 residents.
              </p>
              <a className={styles.link} href="/journal/starting-the-data-analytics-club">
                Read the story
              </a>
            </div>
            <Perch size="150" yaw="-0.6" style={{ right: "calc(var(--pad) * 0.6)", top: "24%" }} />
          </div>

          <div data-panel data-bg="#d6ecfc" className={`${styles.panel} ${styles.bloom}`}>
            <div data-bloom className={styles.flower} />
          </div>
        </div>
      </div>
    </section>
  );
}
