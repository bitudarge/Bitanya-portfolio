import { useEffect } from "react";
import styles from "./Journal.module.css";
import { POSTS } from "./posts";
import { lastPlace } from "../place";

// One page serves both /journal and /journal/<slug> (see the rewrites in
// vercel.json and vite.config.js), so the path decides what to render.
function currentSlug() {
  const match = window.location.pathname.match(/^\/journal\/([^/]+)\/?$/);
  return match ? decodeURIComponent(match[1]) : null;
}

export function Journal() {
  const slug = currentSlug();
  const post = slug ? POSTS.find((p) => p.slug === slug) : null;

  useEffect(() => {
    document.title = post ? `${post.title} · Bitanya Darge` : "Journal · Bitanya Darge";
  }, [post]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <a className={styles.name} href="/">
          Bitanya Darge
        </a>
        <nav className={styles.nav}>
          <a className={styles.navLink} href="/">
            Portfolio
          </a>
          <a className={`${styles.navLink} ${styles.current}`} href="/journal">
            Journal
          </a>
        </nav>
      </header>
      <main className={styles.main}>
        {slug && !post ? <NotFound /> : post ? <Post post={post} /> : <PostList />}
      </main>
    </div>
  );
}

/** Back to the card on the portfolio that led here, if one did. */
function Return() {
  const place = lastPlace();
  return (
    place && (
      <a className={styles.back} href={`/#${place.card}`}>
        &larr; Back to {place.from}
      </a>
    )
  );
}

function PostList() {
  const [featured, ...rest] = POSTS;
  return (
    <>
      <Return />
      <h1 className={styles.listTitle}>Journal</h1>

      <a
        className={featured.cover ? styles.featured : styles.featuredPlain}
        href={`/journal/${featured.slug}`}
      >
        {featured.cover && (
          <div className={styles.coverWrap}>
            <img className={styles.cover} src={featured.cover} alt="" />
          </div>
        )}
        <div className={styles.featuredText}>
          <p className={styles.label}>Latest · {featured.topic}</p>
          <h2 className={styles.featuredTitle}>{featured.title}</h2>
          <p className={styles.summary}>{featured.summary}</p>
        </div>
      </a>

      <ul className={styles.list}>
        {rest.map((p) => (
          <li key={p.slug}>
            <a className={styles.row} href={`/journal/${p.slug}`}>
              <span className={styles.topic}>{p.topic}</span>
              <div>
                <h2 className={styles.rowTitle}>{p.title}</h2>
                <p className={styles.summary}>{p.summary}</p>
              </div>
              {p.cover && (
                <div className={styles.thumb}>
                  <img className={styles.cover} src={p.cover} alt="" loading="lazy" />
                </div>
              )}
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

function Post({ post }) {
  const { Body } = post;
  const next = POSTS[(POSTS.indexOf(post) + 1) % POSTS.length];
  return (
    <article className={styles.article}>
      <nav className={styles.ways} aria-label="Back">
        <Return />
        <a className={styles.back} href="/journal">
          {lastPlace() ? "All posts" : "← All posts"}
        </a>
      </nav>
      <h1 className={styles.postTitle}>{post.title}</h1>
      <p className={styles.dek}>{post.summary}</p>
      <div className={styles.prose}>
        <Body />
      </div>
      {next !== post && (
        <a className={styles.next} href={`/journal/${next.slug}`}>
          <span className={styles.label}>Next post</span>
          <span className={styles.nextTitle}>{next.title} &rarr;</span>
        </a>
      )}
      <Return />
    </article>
  );
}

function NotFound() {
  return (
    <div>
      <h1 className={styles.listTitle}>Post not found</h1>
      <a className={styles.back} href="/journal">
        &larr; All posts
      </a>
    </div>
  );
}
