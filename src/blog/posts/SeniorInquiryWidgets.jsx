import { useEffect, useRef, useState } from "react";
import styles from "./SeniorInquiryWidgets.module.css";

const OPTIONS = ["A, C, B, D", "C, A, B, D", "A, B, C, D", "D, A, C, B"];
const ANSWER = 0;

export function PuzzleTry() {
  const [choice, setChoice] = useState(null);
  const solved = choice === ANSWER;

  return (
    <div className={styles.card}>
      <p className={styles.puzzle}>
        Place four students, A, B, C and D, in line from first to fourth. A is before C. C is
        before B. D is immediately after B. Which order is correct?
      </p>
      <div className={styles.options}>
        {OPTIONS.map((opt, i) => (
          <button
            key={opt}
            type="button"
            className={`${styles.option} ${choice === i ? (solved ? styles.right : styles.wrong) : ""}`}
            onClick={() => setChoice(i)}
            aria-pressed={choice === i}
          >
            {opt}
          </button>
        ))}
      </div>
      <p className={styles.feedback} aria-live="polite">
        {choice === null
          ? ""
          : solved
            ? "Correct. A comes before C, C before B, and D right after B."
            : "Not quite. Try again."}
      </p>
    </div>
  );
}

// Fires once when the element scrolls into view.
function useInView() {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, seen];
}

export function UptakeDots() {
  const [ref, seen] = useInView();
  return (
    <div ref={ref} className={`${styles.card} ${seen ? styles.seen : ""}`}>
      <div className={styles.dots} role="img" aria-label="19 students had the chatbot. 5 used it.">
        {Array.from({ length: 19 }, (_, i) => (
          <span
            key={i}
            className={`${styles.dot} ${i < 5 ? styles.dotUsed : ""}`}
            style={{ transitionDelay: `${i * 40}ms` }}
          />
        ))}
      </div>
      <div className={styles.legend}>
        <span>
          <i className={`${styles.swatch} ${styles.dotUsed}`} /> Used the chatbot (5)
        </span>
        <span>
          <i className={styles.swatch} /> Never opened it (14)
        </span>
      </div>
    </div>
  );
}

// Group means from the paper (percent correct). The AI group is only 5 people.
const SERIES = [
  { key: "ai", label: "Used AI", n: 5, practice: 63.3, final: 26.7, color: "#db2777" },
  { key: "no", label: "Didn’t use AI", n: 35, practice: 89.5, final: 88.6, color: "#0891b2" },
];

const W = 440;
const H = 300;
const PAD = { top: 20, right: 64, bottom: 40, left: 48 };
const X = { practice: PAD.left + 44, final: W - PAD.right - 24 };
const y = (v) => PAD.top + (1 - v / 100) * (H - PAD.top - PAD.bottom);

export function AccuracyChart() {
  const [revealed, setRevealed] = useState(false);
  const [hover, setHover] = useState(null);

  const points = SERIES.flatMap((s) => [
    { s, phase: "practice", label: "Practice", value: s.practice },
    ...(revealed ? [{ s, phase: "final", label: "Final test", value: s.final }] : []),
  ]);

  return (
    <div className={styles.card}>
      <div className={styles.chartTop}>
        <div className={styles.legend}>
          {SERIES.map((s) => (
            <span key={s.key}>
              <i className={styles.swatch} style={{ background: s.color, borderColor: s.color }} />
              {s.label} (n = {s.n})
            </span>
          ))}
        </div>
        <button type="button" className={styles.reveal} onClick={() => setRevealed((r) => !r)}>
          {revealed ? "Give the AI back" : "Take the AI away"}
        </button>
      </div>

      <div className={styles.chartWrap}>
        <svg viewBox={`0 0 ${W} ${H}`} className={styles.chart} role="img"
          aria-label="Accuracy from practice to final test. Used AI: 63% to 27%. Didn't use AI: 90% to 89%.">
          {[0, 25, 50, 75, 100].map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={W - PAD.right + 10} y1={y(t)} y2={y(t)} className={styles.grid} />
              <text x={PAD.left - 10} y={y(t)} className={styles.tick} textAnchor="end" dominantBaseline="middle">
                {t}%
              </text>
            </g>
          ))}
          <text x={X.practice} y={H - 12} className={styles.axis} textAnchor="middle">Practice</text>
          <text x={X.final} y={H - 12} className={styles.axis} textAnchor="middle">Final test (no AI)</text>

          {SERIES.map((s) => (
            <g key={s.key}>
              <line
                x1={X.practice} y1={y(s.practice)} x2={X.final} y2={y(s.final)}
                stroke={s.color} pathLength="1"
                className={`${styles.line} ${revealed ? styles.lineOn : ""}`}
              />
              <text
                x={X.final + 14} y={y(s.final)} dominantBaseline="middle"
                className={`${styles.endLabel} ${revealed ? styles.fadeOn : ""}`}
              >
                {Math.round(s.final)}%
              </text>
            </g>
          ))}

          {points.map((p) => (
            <g key={p.s.key + p.phase}
              tabIndex={0}
              className={p.phase === "final" ? styles.finalPoint : undefined}
              onMouseEnter={() => setHover(p)} onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(p)} onBlur={() => setHover(null)}
              onClick={() => setHover(p)}>
              <circle cx={X[p.phase]} cy={y(p.value)} r="18" fill="transparent" />
              <circle cx={X[p.phase]} cy={y(p.value)} r="6" fill={p.s.color} className={styles.point} />
            </g>
          ))}
        </svg>

        {hover && (
          <div
            className={`${styles.tooltip} ${hover.phase === "practice" ? styles.tipLeft : styles.tipRight}`}
            style={{ left: `${(X[hover.phase] / W) * 100}%`, top: `${(y(hover.value) / H) * 100}%` }}
          >
            <strong>{hover.s.label}</strong>
            <span>{hover.label}: {hover.value.toFixed(1)}% correct</span>
          </div>
        )}
      </div>
    </div>
  );
}

const STEPS = [
  ["Questionnaire", "26 questions on how much you rely on AI day to day (Wu et al., 2026)."],
  ["Warm-up", "3 puzzles on your own, with the answers explained after."],
  ["Practice", "6 puzzles. Half the students, picked at random, had a Gemini chatbot on the page they could use however they wanted. The other half had no AI."],
  ["Final test", "A quick anxiety check, then 3 new puzzles with no AI for anyone."],
];

export function StudySteps() {
  return (
    <ol className={styles.steps}>
      {STEPS.map(([title, text], i) => (
        <li key={title}>
          <span className={styles.stepNum}>{i + 1}</span>
          <div>
            <strong>{title}</strong>
            <p>{text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
