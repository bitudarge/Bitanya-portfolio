import { useEffect, useRef } from "react";
import styles from "./Details.module.css";
import { getImageUrl } from "../utils";

/** Dialog for an involvement photo. */
export function Details({ item, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    if (item) ref.current.showModal();
  }, [item]);

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby="details-title"
      data-lenis-prevent
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current.close()}
    >
      {item && (
        <div className={styles.body}>
          <img src={getImageUrl(item.src)} alt="" />
          <div className={styles.text}>
            <h2 id="details-title">{item.title}</h2>
            {item.when && <p className={styles.muted}>{item.when}</p>}
            <p>{item.body}</p>
            <div className={styles.actions}>
              {item.link && <a href={item.link.href}>{item.link.label}</a>}
              <button type="button" onClick={() => ref.current.close()}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
