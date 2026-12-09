import { startFactoryApp } from "./runtime.js";

startFactoryApp("wizard").catch((error: unknown) => {
  console.error("Factory Wizard MCP falhou ao iniciar:", error);
  process.exitCode = 1;
});
