import React from "react";
import ReactDOM from "react-dom/client";
import { Blog } from "./Blog.jsx";
import "../index.css";

import "@fontsource/fraunces/400.css";
import "@fontsource/fraunces/600.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/600.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Blog />
  </React.StrictMode>
);
