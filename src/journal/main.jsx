import React from "react";
import ReactDOM from "react-dom/client";
import { Journal } from "./Journal.jsx";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/figtree";
import "../index.css";


ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Journal />
  </React.StrictMode>
);
