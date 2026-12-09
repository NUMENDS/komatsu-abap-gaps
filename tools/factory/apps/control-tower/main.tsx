import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ControlTower } from "./ControlTower";

createRoot(document.getElementById("root")!).render(<StrictMode><ControlTower /></StrictMode>);
