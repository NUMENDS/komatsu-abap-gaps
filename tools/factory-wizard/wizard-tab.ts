import {
  createServer as createHttpServer,
  type IncomingMessage,
  type Server,
  type ServerResponse
} from "node:http";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import type { AddressInfo } from "node:net";

export type WizardToolResult = {
  content: Array<{ type: "text"; text: string }>;
  structuredContent?: unknown;
  isError?: boolean;
};

export type WizardToolHandler = (
  name: string,
  args: unknown
) => Promise<WizardToolResult>;

const MAX_BODY_BYTES = 40 * 1024 * 1024;
const KEEP_ALIVE_MS = 25_000;

/*
 * Aba do wizard servida fora do chat. O estado chega do agente via
 * open_factory_wizard (publish) e as ações do usuário ficam numa fila
 * consumida pela tool wait_factory_wizard_message.
 */
export class WizardTab {
  url = "";
  private readonly instance = randomUUID();
  private port = 0;
  private clients = new Map<ServerResponse, "wizard" | "tower">();
  private latest: { seq: number; result: WizardToolResult } | null = null;
  private seq = 0;
  private queue: string[] = [];
  private waiter: ((message: string | null) => void) | null = null;
  private toolHandler: WizardToolHandler | null = null;

  get connected(): boolean {
    return [...this.clients.values()].includes("wizard");
  }

  get controlTower() {
    return { url: new URL("/control-tower", this.url).href, connected: [...this.clients.values()].includes("tower") };
  }

  refreshControlTower(gapId?: string): void {
    for (const [client, view] of this.clients) {
      if (view === "tower") client.write("event: tower-refresh\ndata: " + JSON.stringify({ gapId }) + "\n\n");
    }
  }

  setToolHandler(handler: WizardToolHandler): void {
    this.toolHandler = handler;
  }

  publish(result: WizardToolResult): void {
    this.latest = { seq: ++this.seq, result };
    for (const [client, view] of this.clients) {
      if (view === "wizard") this.writeLatest(client);
    }
  }

  currentState(): unknown {
    return this.latest?.result.structuredContent;
  }

  waitForMessage(timeoutMs: number, signal: AbortSignal): Promise<string | null> {
    const queued = this.queue.shift();
    if (queued !== undefined) return Promise.resolve(queued);

    // Só uma espera ativa: a anterior encerra sem mensagem.
    this.waiter?.(null);

    return new Promise((resolve) => {
      const finish = (message: string | null) => {
        clearTimeout(timer);
        signal.removeEventListener("abort", onAbort);
        if (this.waiter === finish) this.waiter = null;
        resolve(message);
      };
      const onAbort = () => finish(null);
      const timer = setTimeout(() => finish(null), timeoutMs);
      signal.addEventListener("abort", onAbort, { once: true });
      this.waiter = finish;
    });
  }

  async listen(preferredPort: number, htmlPath: string): Promise<string> {
    let server: Server;
    try {
      server = await this.listenOn(preferredPort, htmlPath);
    } catch (failure) {
      if ((failure as NodeJS.ErrnoException).code !== "EADDRINUSE") throw failure;
      server = await this.listenOn(0, htmlPath);
    }
    server.unref();
    this.port = (server.address() as AddressInfo).port;
    this.url = `http://127.0.0.1:${this.port}/`;
    setInterval(() => {
      for (const client of this.clients.keys()) client.write(": keep-alive\n\n");
    }, KEEP_ALIVE_MS).unref();
    return this.url;
  }

  pushMessage(message: string): void {
    this.enqueue(message);
  }

  private enqueue(message: string): void {
    if (this.waiter) this.waiter(message);
    else this.queue.push(message);
  }

  private listenOn(port: number, htmlPath: string): Promise<Server> {
    const server = createHttpServer((request, response) => {
      this.route(request, response, htmlPath).catch((failure: unknown) => {
        console.error("Factory Wizard aba:", failure);
        if (!response.headersSent) sendJson(response, 500, { error: "Falha interna do wizard." });
        else response.end();
      });
    });
    return new Promise((resolve, reject) => {
      server.once("error", reject);
      server.listen(port, "127.0.0.1", () => {
        server.off("error", reject);
        resolve(server);
      });
    });
  }

  private isLocalHost(value: string | undefined): boolean {
    return value === `127.0.0.1:${this.port}` || value === `localhost:${this.port}`;
  }

  private async route(request: IncomingMessage, response: ServerResponse, htmlPath: string): Promise<void> {
    // Bloqueia DNS rebinding e chamadas de outras origens no navegador.
    if (!this.isLocalHost(request.headers.host)) {
      sendJson(response, 403, { error: "Host não permitido." });
      return;
    }
    const url = new URL(request.url ?? "/", "http://localhost");
    const pathname = url.pathname;

    if (request.method === "GET" && ["/", "/index.html", "/control-tower"].includes(pathname)) {
      response.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store"
      });
      response.end(await readFile(htmlPath, "utf8"));
      return;
    }

    if (request.method === "GET" && pathname === "/api/events") {
      response.writeHead(200, {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-store",
        Connection: "keep-alive"
      });
      response.write("retry: 2000\n\n");
      const view = url.searchParams.get("view") === "tower" ? "tower" : "wizard";
      this.clients.set(response, view);
      request.on("close", () => this.clients.delete(response));
      if (view === "wizard") this.writeLatest(response);
      return;
    }

    if (request.method !== "POST" || !["/api/tools/call", "/api/messages"].includes(pathname)) {
      sendJson(response, 404, { error: "Rota não encontrada." });
      return;
    }

    const origin = request.headers.origin;
    if (!origin || !this.isLocalHost(origin.replace(/^http:\/\//, ""))) {
      sendJson(response, 403, { error: "Origem não permitida." });
      return;
    }
    if (!request.headers["content-type"]?.startsWith("application/json")) {
      sendJson(response, 415, { error: "Envie application/json." });
      return;
    }

    const body = await readJsonBody(request);
    if (body === undefined) {
      sendJson(response, 413, { error: "Requisição inválida ou acima de 40 MB." });
      return;
    }

    if (pathname === "/api/messages") {
      const content = (body as { content?: unknown }).content;
      const text = Array.isArray(content)
        ? content
            .filter((item): item is { type: "text"; text: string } =>
              Boolean(item) && item.type === "text" && typeof item.text === "string")
            .map((item) => item.text)
            .join("\n\n")
        : "";
      if (!text.trim()) {
        sendJson(response, 400, { isError: true, error: "Mensagem vazia." });
        return;
      }
      this.enqueue(text);
      sendJson(response, 200, { isError: false });
      return;
    }

    const { name, arguments: args } = body as { name?: unknown; arguments?: unknown };
    if (typeof name !== "string" || !this.toolHandler) {
      sendJson(response, 400, { error: "Tool inválida." });
      return;
    }
    let result: WizardToolResult;
    try {
      result = await this.toolHandler(name, args ?? {});
    } catch (failure) {
      result = {
        isError: true,
        content: [{ type: "text", text: failure instanceof Error ? failure.message : String(failure) }]
      };
    }
    sendJson(response, 200, result);
  }

  private writeLatest(client: ServerResponse): void {
    if (!this.latest) return;
    client.write(`id: ${this.latest.seq}\nevent: toolresult\ndata: ${JSON.stringify({ instance: this.instance, ...this.latest })}\n\n`);
  }
}

function sendJson(response: ServerResponse, status: number, value: unknown): void {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  response.end(JSON.stringify(value));
}

function readJsonBody(request: IncomingMessage): Promise<unknown> {
  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let size = 0;
    request.on("data", (chunk: Buffer) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        resolve(undefined);
        request.destroy();
        return;
      }
      chunks.push(chunk);
    });
    request.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        resolve(undefined);
      }
    });
    request.on("error", () => resolve(undefined));
  });
}
