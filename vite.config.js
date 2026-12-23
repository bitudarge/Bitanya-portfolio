import { mkdirSync, readFileSync, writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Mirrors the /journal rewrites in vercel.json so post URLs also work under
// `vite` and `vite preview`.
const journalRewrite = {
  name: "journal-rewrite",
  configureServer(server) {
    server.middlewares.use(rewriteJournal);
  },
  configurePreviewServer(server) {
    server.middlewares.use(rewriteJournal);
  },
};

function rewriteJournal(req, _res, next) {
  if (/^\/journal(\/[^./]+)?\/?(\?.*)?$/.test(req.url)) req.url = "/journal/index.html";
  next();
}

const SITE = "https://www.bitanyadarge.com";
const escape = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// Gives each story its own title, description and address in the HTML, for
// search engines and link previews, and lists every page in a sitemap.
const searchPages = {
  name: "search-pages",
  apply: "build",
  writeBundle({ dir }) {
    const posts = JSON.parse(readFileSync(new URL("./src/journal/posts/posts.json", import.meta.url), "utf8"));
    const page = readFileSync(`${dir}/journal/index.html`, "utf8");
    posts.forEach(({ slug, title, summary, cover }) => {
      const url = `${SITE}/journal/${slug}`;
      const head = `<title>${escape(title)} · Bitanya Darge</title>
    <meta name="description" content="${escape(summary)}" />
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="article" />
    <meta property="og:title" content="${escape(title)}" />
    <meta property="og:description" content="${escape(summary)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${SITE}${cover ?? "/assets/share.jpg"}" />
    <meta name="twitter:card" content="summary_large_image" />
  </head>`;
      const html = page
        .replace(/<title>.*?<\/title>/s, "")
        .replace(/<meta name="description".*?>/s, "")
        .replace(/<link rel="canonical".*?>/s, "")
        .replace("</head>", () => head);
      mkdirSync(`${dir}/journal/${slug}`, { recursive: true });
      writeFileSync(`${dir}/journal/${slug}/index.html`, html);
    });
    const urls = ["/", "/journal", ...posts.map(({ slug }) => `/journal/${slug}`)];
    writeFileSync(
      `${dir}/sitemap.xml`,
      `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((path) => `  <url><loc>${SITE}${path}</loc></url>`).join("\n")}
</urlset>
`
    );
  },
};

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), journalRewrite, searchPages],
  css: {
    modules: {
      localsConvention: "camelCase",
    },
  },
  build: {
    rollupOptions: {
      // Three pages: the portfolio, the lightweight /connect page the
      // NFC tag opens, and the journal.
      input: {
        main: fileURLToPath(new URL("./index.html", import.meta.url)),
        connect: fileURLToPath(new URL("./connect/index.html", import.meta.url)),
        journal: fileURLToPath(new URL("./journal/index.html", import.meta.url)),
      },
    },
  },
});
