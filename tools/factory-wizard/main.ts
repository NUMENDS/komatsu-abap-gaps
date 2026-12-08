import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "./server.js";
import { WizardTab } from "./wizard-tab.js";

const DEFAULT_TAB_PORT = 47831;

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

async function main(): Promise<void> {
  const tab = new WizardTab();
  const server = createServer(getWorkspaceRoot(), tab);
  const port = Number(getArgument("--port") ?? DEFAULT_TAB_PORT);
  const htmlPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "mcp-app.html");
  await tab.listen(Number.isInteger(port) ? port : DEFAULT_TAB_PORT, htmlPath);
  await server.connect(new StdioServerTransport());
  // O listener só entra depois do handshake: antes disso, o fim do stdin
  // derrubava o processo no meio da conexão do Cursor.
  process.stdin.on("end", () => process.exit(0));
}

main().catch((error: unknown) => {
  // stdout é reservado para o protocolo MCP em stdio.
  console.error("Factory Wizard MCP falhou ao iniciar:", error);
  process.exitCode = 1;
});
