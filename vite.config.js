import { fileURLToPath } from "url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Mirrors the /blog rewrites in vercel.json so post URLs also work under
// `vite` and `vite preview`.
const blogRewrite = {
  name: "blog-rewrite",
  configureServer(server) {
    server.middlewares.use(rewriteBlog);
  },
  configurePreviewServer(server) {
    server.middlewares.use(rewriteBlog);
  },
};

function rewriteBlog(req, _res, next) {
  if (/^\/blog(\/[^./]+)?\/?(\?.*)?$/.test(req.url)) req.url = "/blog/index.html";
  next();
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), blogRewrite],
  css: {
    modules: {
      localsConvention: "camelCase",
    },
  },
  build: {
    rollupOptions: {
      // Three pages: the portfolio, the lightweight /connect page the
      // NFC tag opens, and the blog.
      input: {
        main: fileURLToPath(new URL("./index.html", import.meta.url)),
        connect: fileURLToPath(new URL("./connect/index.html", import.meta.url)),
        blog: fileURLToPath(new URL("./blog/index.html", import.meta.url)),
      },
    },
  },
});
