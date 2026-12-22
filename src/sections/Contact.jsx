import styles from "./Contact.module.css";
import { Cloud } from "./Cloud";

const EMAIL = "bitanyadarge@gmail.com";

export function Contact() {
  return (
    <footer id="contact" data-bg="#a4d0f0" className={styles.contact}>
      <Cloud name="puff-3" float="0.3" style={{ left: "-18vw", bottom: "-9vw", width: "max(62vw, 460px)" }} />
      <Cloud name="puff-1" float="0.5" style={{ right: "-16vw", bottom: "-11vw", width: "max(66vw, 480px)" }} />
      <canvas data-trail className={styles.trail} aria-hidden="true" />
      <i className="perch" data-perch data-chase data-size="104" style={{ left: "50%", top: "76%" }} />
      <h2>Contact</h2>
      <a className={styles.email} href={`mailto:${EMAIL}`}>
        {EMAIL}
      </a>
      <ul>
        <li>
          <a href="https://linkedin.com/in/bitanya-darge" target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
        </li>
        <li>
          <a href="https://github.com/bitudarge" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        </li>
      </ul>
    </footer>
  );
}
