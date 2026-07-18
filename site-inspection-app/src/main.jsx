import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { storage } from "./lib/storage.js";
import "./index.css";

// Make window.storage available exactly like it was in the Claude.ai
// artifact preview, so App.jsx doesn't need to change at all.
window.storage = storage;

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
