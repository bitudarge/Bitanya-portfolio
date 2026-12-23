import { useEffect, useState } from "react";
import styles from "./Typewriter.module.css";

const WORDS = ["data scientist", "data analyst", "builder", "researcher"];

const sharedPrefix = (a, b) => {
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return i;
};

/** Types each word in turn, erasing only what the next one does not share. */
export function Typewriter({ still, waiting }) {
  const [text, setText] = useState("");

  useEffect(() => {
    if (still || waiting) return;
    let timer = 0;
    let current = "";
    let word = 0;
    const step = () => {
      const target = WORDS[word];
      let delay = 60 + Math.random() * 50;
      if (current === target) {
        word = (word + 1) % WORDS.length;
        delay = 1900;
      } else if (target.startsWith(current)) {
        current = target.slice(0, current.length + 1);
      } else {
        current = current.slice(0, Math.max(sharedPrefix(current, target), current.length - 1));
        delay = 32;
      }
      setText(current);
      timer = setTimeout(step, delay);
    };
    timer = setTimeout(step, 900);
    return () => clearTimeout(timer);
  }, [still, waiting]);

  const all = WORDS.join(", ");
  if (still) return <p className={styles.line}>{all}</p>;
  return (
    <p className={styles.line}>
      <span className="sr-only">{all}</span>
      <span aria-hidden="true">
        {text}
        <i className={styles.caret} />
      </span>
    </p>
  );
}
