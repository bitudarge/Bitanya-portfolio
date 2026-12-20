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

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), journalRewrite],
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
