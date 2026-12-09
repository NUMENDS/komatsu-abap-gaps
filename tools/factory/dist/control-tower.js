import { startFactoryApp } from "./runtime.js";
startFactoryApp("tower").catch((error) => {
    console.error("Control Tower MCP falhou ao iniciar:", error);
    process.exitCode = 1;
});
