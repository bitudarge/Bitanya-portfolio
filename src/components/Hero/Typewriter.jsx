import { useEffect, useImperativeHandle, useRef, useState } from "react";
import styles from "./Hero.module.css";
import { heroShape } from "../Morph/heroShape";

// A `typo` is typed first, then fixed. `shape` is what the dots form meanwhile.
const PHRASES = [
  { text: "a data analyst.", shape: "chart" },
  { text: "a builder.", typo: "a buidl", shape: "laptop" },
  { text: "a researcher.", shape: "brain" },
];

const SUMMARY = new Intl.ListFormat("en").format(PHRASES.map((p) => p.text.replace(/\.$/, ""))) + ".";

const START_MS = 1300;
const TYPE_MS = [55, 110];
const ERASE_MS = 32;
const HOLD_MS = 3200;
const TYPO_HOLD_MS = 420;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const typeDelay = () => TYPE_MS[0] + Math.random() * (TYPE_MS[1] - TYPE_MS[0]);

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const sharedPrefix = (a, b) => {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return i;
};

// Types each phrase in turn, erasing only back to the part the next phrase shares.
// `controls.current.next()` jumps to the next phrase, even mid-word.
export const Typewriter = ({ controls }) => {
  const [text, setText] = useState(() => (prefersReducedMotion() ? PHRASES[0].text : ""));
  const [idle, setIdle] = useState(true);
  const textRef = useRef(text);
  const indexRef = useRef(0);
  // Every run gets a number; a run stops as soon as a newer one has started.
  const runRef = useRef(0);

  const start = async (from, delay) => {
    const run = ++runRef.current;
    const pause = async (ms) => {
      await wait(ms);
      return run === runRef.current;
    };
    const set = (value) => {
      textRef.current = value;
      setText(value);
    };
    // Erases to the shared prefix, then types the rest. False if interrupted.
    const goTo = async (target) => {
      setIdle(false);
      for (let n = textRef.current.length; n > sharedPrefix(textRef.current, target); n--) {
        if (!(await pause(ERASE_MS))) return false;
        set(textRef.current.slice(0, -1));
      }
      while (textRef.current.length < target.length) {
        if (!(await pause(typeDelay()))) return false;
        set(target.slice(0, textRef.current.length + 1));
      }
      setIdle(true);
      return true;
    };

    if (delay && !(await pause(delay))) return;
    for (let i = from; ; i = (i + 1) % PHRASES.length) {
      const { text: phrase, typo, shape } = PHRASES[i];
      indexRef.current = i;
      heroShape.name = shape;
      if (typo && !((await goTo(typo)) && (await pause(TYPO_HOLD_MS)))) return;
      if (!((await goTo(phrase)) && (await pause(HOLD_MS)))) return;
    }
  };

  useImperativeHandle(controls, () => ({
    next() {
      const i = (indexRef.current + 1) % PHRASES.length;
      if (!prefersReducedMotion()) return start(i, 0);
      indexRef.current = i;
      heroShape.name = PHRASES[i].shape;
      setText(PHRASES[i].text);
    },
  }));

  useEffect(() => {
    heroShape.name = PHRASES[0].shape;
    if (!prefersReducedMotion()) start(0, START_MS);
    const runs = runRef;
    return () => {
      runs.current++;
    };
  }, []);

  return (
    <p className={styles.line}>
      <span className={styles.srOnly}>
        I&rsquo;m {SUMMARY}
      </span>
      <span aria-hidden="true">
        I&rsquo;m <span className={styles.typed}>{text}</span>
        <span className={`${styles.caret} ${idle ? styles.blink : ""}`} />
      </span>
    </p>
  );
};
