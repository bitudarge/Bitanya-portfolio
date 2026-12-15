import { useState } from "react";
import styles from "./SeniorInquiryWidgets.module.css";

const CLUES = [
  "Omar finished before Mira.",
  "Pia finished immediately after Mira.",
  "Noor finished before Omar.",
];
const OPTIONS = [
  "Omar, Noor, Mira, Pia",
  "Noor, Omar, Pia, Mira",
  "Noor, Mira, Omar, Pia",
  "Noor, Omar, Mira, Pia",
];
const ANSWER = 3;
const SOLUTION =
  "Noor is before Omar, and Omar is before Mira, so the order starts Noor, Omar, Mira. Pia comes right after Mira, so Pia is last: Noor, Omar, Mira, Pia.";

// A working copy of one practice puzzle from the study site, AI panel included.
export function StudyPage() {
  const [choice, setChoice] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [aiSolved, setAiSolved] = useState(false);

  const pick = (i) => {
    setChoice(i);
    setSubmitted(false);
  };

  return (
    <div className={styles.study}>
      <div className={styles.task}>
        <p className={styles.prompt}>
          Four runners - Mira, Noor, Omar, and Pia - finished a race one at a time. Use the clues
          to put them in order from first to fourth. Choose the only order that satisfies every
          clue.
        </p>
        <ul className={styles.clues}>
          {CLUES.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        <p className={styles.selectLabel}>Select one answer:</p>
        <div className={styles.options} role="radiogroup">
          {OPTIONS.map((opt, i) => {
            const state = submitted && choice === i ? (i === ANSWER ? styles.right : styles.wrong) : "";
            return (
              <label key={opt} className={`${styles.option} ${state}`}>
                <input type="radio" name="study-answer" checked={choice === i} onChange={() => pick(i)} />
                {opt}
              </label>
            );
          })}
        </div>
        <div className={styles.taskButtons}>
          <button type="button" className={styles.skip} onClick={() => { setChoice(ANSWER); setSubmitted(true); }}>
            Skip
          </button>
          <button type="button" className={styles.submit} disabled={choice === null} onClick={() => setSubmitted(true)}>
            Submit Answer
          </button>
        </div>
        <p className={styles.feedback} aria-live="polite">
          {submitted ? (choice === ANSWER ? "Correct." : "Not quite. Try another order.") : ""}
        </p>
      </div>

      <div className={styles.ai}>
        <div className={styles.aiHeader}>
          <span className={styles.aiDot} /> AI assistant
        </div>
        <div className={styles.aiBody} aria-live="polite">
          {aiSolved ? (
            <p className={styles.aiMessage}>{SOLUTION}</p>
          ) : (
            <p className={styles.aiEmpty}>
              Ask anything about this puzzle. For a full worked solution, use the button below.
            </p>
          )}
        </div>
        <div className={styles.aiActions}>
          <button type="button" className={styles.solve} onClick={() => setAiSolved(true)}>
            Ask AI to solve this puzzle
          </button>
        </div>
      </div>
    </div>
  );
}

const STEPS = [
  ["Questionnaire", "26 questions on how much you rely on AI day to day."],
  ["Warm-up", "3 puzzles on your own, with the answers explained after."],
  ["Practice", "6 puzzles. Half the students, picked at random, had the AI assistant. The other half didn't."],
  ["Final test", "A quick anxiety check, then 3 new puzzles with no AI for anyone."],
];

export function StudySteps() {
  return (
    <ol className={styles.steps}>
      {STEPS.map(([title, text]) => (
        <li key={title} className={styles.step}>
          <strong>{title}</strong>
          <span>{text}</span>
        </li>
      ))}
    </ol>
  );
}

// Means from the paper; SE values read off the paper's Figure 1.
const SERIES = [
  { key: "ai", label: "Used AI", n: 5, color: "#db2777", marker: "square",
    points: [{ v: 63.3, se: 17.7 }, { v: 26.7, se: 16.3 }] },
  { key: "no", label: "Did not use AI", n: 35, color: "#0891b2", marker: "circle",
    points: [{ v: 89.5, se: 2.7 }, { v: 88.6, se: 3.9 }] },
];

const W = 440;
const H = 300;
const PAD = { top: 16, right: 40, bottom: 40, left: 52 };
const XS = [PAD.left + 50, W - PAD.right - 50];
const y = (v) => PAD.top + (1 - v / 100) * (H - PAD.top - PAD.bottom);

function Marker({ shape, x, cy, color }) {
  return shape === "square" ? (
    <rect x={x - 6} y={cy - 6} width="12" height="12" rx="2" fill={color} stroke="#fff" strokeWidth="2" />
  ) : (
    <circle cx={x} cy={cy} r="6.5" fill={color} stroke="#fff" strokeWidth="2" />
  );
}

export function AccuracyFigure() {
  return (
    <figure className={styles.figure}>
      <p className={styles.figTitle}>
        <strong>Figure 1.</strong> Mean reasoning accuracy by actual AI use across task phases
      </p>
      <div className={styles.legend}>
        {SERIES.map((s) => (
          <span key={s.key}>
            <i className={styles.swatch} style={{ background: s.color, borderRadius: s.marker === "square" ? 2 : "50%" }} />
            {s.label} (n = {s.n})
          </span>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className={styles.chart} role="img"
        aria-label="Used AI: 63.3% in practice, 26.7% on the final test. Did not use AI: 89.5% in practice, 88.6% on the final test.">
        {[0, 20, 40, 60, 80, 100].map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className={styles.grid} />
            <text x={PAD.left - 10} y={y(t)} className={styles.tick} textAnchor="end" dominantBaseline="middle">{t}</text>
          </g>
        ))}
        <text transform={`translate(14 ${(H - PAD.bottom + PAD.top) / 2}) rotate(-90)`} className={styles.tick} textAnchor="middle">
          Mean accuracy (%)
        </text>
        <text x={XS[0]} y={H - 12} className={styles.axis} textAnchor="middle">Learning</text>
        <text x={XS[1]} y={H - 12} className={styles.axis} textAnchor="middle">Final (unaided)</text>

        {SERIES.map((s) => (
          <g key={s.key}>
            <line x1={XS[0]} y1={y(s.points[0].v)} x2={XS[1]} y2={y(s.points[1].v)} stroke={s.color} strokeWidth="2.5" />
            {s.points.map((p, i) => (
              <g key={i} stroke={s.color} strokeWidth="1.5">
                <line x1={XS[i]} x2={XS[i]} y1={y(p.v + p.se)} y2={y(p.v - p.se)} />
                <line x1={XS[i] - 6} x2={XS[i] + 6} y1={y(p.v + p.se)} y2={y(p.v + p.se)} />
                <line x1={XS[i] - 6} x2={XS[i] + 6} y1={y(p.v - p.se)} y2={y(p.v - p.se)} />
              </g>
            ))}
            {s.points.map((p, i) => (
              <Marker key={i} shape={s.marker} x={XS[i]} cy={y(p.v)} color={s.color} />
            ))}
          </g>
        ))}
      </svg>
      <figcaption>Error bars represent ±1 SE.</figcaption>
    </figure>
  );
}
