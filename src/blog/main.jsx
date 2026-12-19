import React from "react";
import ReactDOM from "react-dom/client";
import { Blog } from "./Blog.jsx";
import "@fontsource-variable/newsreader/opsz.css";
import "@fontsource-variable/newsreader/opsz-italic.css";
import "@fontsource-variable/geist";
import "../index.css";


ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Blog />
  </React.StrictMode>
);
