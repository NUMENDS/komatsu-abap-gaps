import { startFactoryApp } from "./runtime.js";

startFactoryApp("tower").catch((error: unknown) => {
  console.error("Control Tower MCP falhou ao iniciar:", error);
  process.exitCode = 1;
});
