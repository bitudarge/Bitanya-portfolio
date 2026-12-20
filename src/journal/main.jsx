import React from "react";
import ReactDOM from "react-dom/client";
import { Journal } from "./Journal.jsx";
import "@fontsource-variable/newsreader/opsz.css";
import "@fontsource-variable/newsreader/opsz-italic.css";
import "@fontsource-variable/geist";
import "../index.css";


ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Journal />
  </React.StrictMode>
);
