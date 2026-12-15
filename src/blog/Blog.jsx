import { useEffect } from "react";
import styles from "./Blog.module.css";
import { POSTS } from "./posts";

const formatDate = (iso) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

// One page serves both /blog and /blog/<slug> (see the rewrites in
// vercel.json and vite.config.js), so the path decides what to render.
function currentSlug() {
  const match = window.location.pathname.match(/^\/blog\/([^/]+)\/?$/);
  return match ? decodeURIComponent(match[1]) : null;
}

export function Blog() {
  const slug = currentSlug();
  const post = slug ? POSTS.find((p) => p.slug === slug) : null;

  useEffect(() => {
    document.title = post ? `${post.title} · Bitanya Darge` : "Blog · Bitanya Darge";
  }, [post]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <a className={styles.name} href="/">
          Bitanya
        </a>
        <a className={styles.navLink} href="/blog">
          Blog
        </a>
      </header>
      <main className={styles.main}>
        {slug && !post ? <NotFound /> : post ? <Post post={post} /> : <PostList />}
      </main>
    </div>
  );
}

function PostList() {
  return (
    <>
      <h1 className={styles.listTitle}>Blog</h1>
      <ul className={styles.list}>
        {POSTS.map((p) => (
          <li key={p.slug}>
            <a className={styles.card} href={`/blog/${p.slug}`}>
              <img className={styles.cardImage} src={p.cover} alt="" loading="lazy" />
              <div>
                <time className={styles.date} dateTime={p.date}>
                  {formatDate(p.date)}
                </time>
                <h2 className={styles.cardTitle}>{p.title}</h2>
                <p className={styles.cardSummary}>{p.summary}</p>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

function Post({ post }) {
  const { Body } = post;
  return (
    <article className={styles.article}>
      <a className={styles.back} href="/blog">
        &larr; All posts
      </a>
      <time className={styles.date} dateTime={post.date}>
        {formatDate(post.date)}
      </time>
      <h1 className={styles.postTitle}>{post.title}</h1>
      <div className={styles.prose}>
        <Body />
      </div>
    </article>
  );
}

function NotFound() {
  return (
    <div className={styles.notFound}>
      <h1 className={styles.listTitle}>Post not found</h1>
      <a className={styles.back} href="/blog">
        &larr; All posts
      </a>
    </div>
  );
}
