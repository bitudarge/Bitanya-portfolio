import styles from "./Contact.module.css";

const EMAIL = "bitanyadarge@gmail.com";

export function Contact() {
  return (
    <footer id="contact" data-bg="#e9ede0" className={styles.contact}>
      <h2 className={styles.title}>Say hello.</h2>
      <a className={styles.email} href={`mailto:${EMAIL}`} data-perch data-land data-size="135" data-yaw="-0.35">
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
