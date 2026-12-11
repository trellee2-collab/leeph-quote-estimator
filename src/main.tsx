import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { EstimatorApp } from "./components/EstimatorApp";
import "./tokens.css";
import "./styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("Missing #root");

createRoot(root).render(
  <StrictMode>
    <EstimatorApp />
  </StrictMode>,
);
