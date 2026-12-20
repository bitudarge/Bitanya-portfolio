import { useEffect, useState } from "react";
import styles from "./Hero.module.css";

// Each fact comes from the About and Experience sections. A `typo` is typed first, then fixed.
const PHRASES = [
  { text: "a data scientist." },
  { text: "a neuroscience grad.", typo: "a neurosceince" },
  { text: "an Alzheimer’s ML researcher." },
  { text: "a data club founder.", typo: "a data clun" },
  { text: "a data analyst." },
];

const SUMMARY = new Intl.ListFormat("en").format(PHRASES.map((p) => p.text.replace(/\.$/, ""))) + ".";

const START_MS = 1300;
const TYPE_MS = [55, 110];
const ERASE_MS = 32;
const HOLD_MS = 1900;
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
export const Typewriter = () => {
  const [text, setText] = useState(() => (prefersReducedMotion() ? PHRASES[0].text : ""));
  const [idle, setIdle] = useState(true);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let cancelled = false;
    let current = "";

    const set = (value) => {
      current = value;
      setText(value);
    };

    // Erases to the shared prefix, then types the rest. Throws to stop on unmount.
    const goTo = async (target) => {
      setIdle(false);
      for (let n = current.length; n > sharedPrefix(current, target); n--) {
        await wait(ERASE_MS);
        if (cancelled) throw new Error("cancelled");
        set(current.slice(0, -1));
      }
      while (current.length < target.length) {
        await wait(typeDelay());
        if (cancelled) throw new Error("cancelled");
        set(target.slice(0, current.length + 1));
      }
      setIdle(true);
    };

    const run = async () => {
      await wait(START_MS);
      for (let i = 0; !cancelled; i = (i + 1) % PHRASES.length) {
        const { text: phrase, typo } = PHRASES[i];
        if (typo) {
          await goTo(typo);
          await wait(TYPO_HOLD_MS);
        }
        await goTo(phrase);
        await wait(HOLD_MS);
      }
    };

    run().catch(() => {});
    return () => {
      cancelled = true;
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
