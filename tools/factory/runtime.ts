import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "./server.js";
import { WizardTab } from "./wizard-tab.js";
import type { FactoryApp } from "./server.js";

function getArgument(name: string): string | undefined {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

function getWorkspaceRoot(): string {
  const root = getArgument("--workspace");

  if (!root) {
    throw new Error("Argumento obrigatório ausente: --workspace <caminho>");
  }

  return root;
}

export async function startFactoryApp(app: FactoryApp): Promise<void> {
  const isTower = app === "tower";
  const defaultPort = isTower ? 47831 : 47832;
  const tab = new WizardTab(app);
  const server = createServer(getWorkspaceRoot(), tab, app);
  const port = Number(getArgument("--port") ?? defaultPort);
  const htmlPath = path.join(path.dirname(fileURLToPath(import.meta.url)), isTower ? "control-tower.html" : "factory-wizard.html");
  await tab.listen(Number.isInteger(port) ? port : defaultPort, htmlPath);
  await server.connect(new StdioServerTransport());
  // O listener só entra depois do handshake: antes disso, o fim do stdin
  // derrubava o processo no meio da conexão do Cursor.
  process.stdin.on("end", () => process.exit(0));
}
