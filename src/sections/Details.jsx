import { useEffect, useRef } from "react";
import styles from "./Details.module.css";
import { getImageUrl } from "../utils";

const linksOf = (item) =>
  [
    item.demo && { href: item.demo, label: "Visit" },
    item.source && { href: item.source, label: item.source.includes("tableau") ? "Dashboard" : "Code" },
    item.poster && { href: getImageUrl(item.poster), label: "Poster" },
    item.link,
  ].filter(Boolean);

/** Dialog for a project or an involvement photo. */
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
          <img
            src={getImageUrl(item.imageSrc ?? item.src)}
            alt=""
            style={item.imageFit === "contain" ? { objectFit: "contain" } : undefined}
          />
          <div className={styles.text}>
            <h2 id="details-title">{item.title}</h2>
            {item.when && <p className={styles.muted}>{item.when}</p>}
            <p>{item.description ?? item.body}</p>
            {item.skills && <p className={styles.muted}>{item.skills.join(", ")}</p>}
            <div className={styles.actions}>
              {linksOf(item).map(({ href, label }) => (
                <a key={href} href={href} {...(!href.startsWith("/journal") && { target: "_blank", rel: "noopener noreferrer" })}>
                  {label}
                </a>
              ))}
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
