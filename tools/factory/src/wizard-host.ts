import type { CallToolResult } from "@modelcontextprotocol/client";
import { useEffect, useRef, useState } from "react";

type Theme = "light" | "dark";
type HostContext = { theme: Theme };

/*
 * Substitui o host MCP Apps do chat pela aba servida pelo próprio
 * servidor do wizard, mantendo a mesma interface usada pela tela.
 */
export class WizardHost {
  ontoolresult?: (result: CallToolResult) => void;
  onhostcontextchanged?: (context: HostContext) => void;
  onrefresh?: (gapId?: string) => void;
  onerror?: (error: unknown) => void;

  getHostContext(): HostContext {
    return { theme: currentTheme() };
  }

  async callServerTool(params: { name: string; arguments?: Record<string, unknown> }): Promise<CallToolResult> {
    try {
      return await postJson<CallToolResult>("/api/tools/call", params);
    } catch (failure) {
      return {
        isError: true,
        content: [{ type: "text", text: failure instanceof Error ? failure.message : "Falha ao chamar o servidor do wizard." }]
      };
    }
  }

  async sendMessage(params: { role: "user"; content: Array<{ type: "text"; text: string }> }): Promise<{ isError?: boolean }> {
    return postJson<{ isError?: boolean }>("/api/messages", params);
  }
}

function currentTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  const value = await response.json().catch(() => null) as (T & { error?: string }) | null;
  if (!response.ok || !value) {
    throw new Error(value?.error ?? `O servidor do wizard respondeu ${response.status}.`);
  }
  return value;
}

export function useWizardHost(options: {
  appInfo?: unknown;
  capabilities?: unknown;
  view?: "tower";
  enabled?: boolean;
  onAppCreated: (host: WizardHost) => void;
}): { app: WizardHost | null; error: Error | null } {
  const [app, setApp] = useState<WizardHost | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const onAppCreated = useRef(options.onAppCreated);
  const view = options.view;
  const enabled = options.enabled ?? true;

  useEffect(() => {
    if (!enabled) return;
    const host = new WizardHost();
    onAppCreated.current(host);
    let lastInstance = "";
    let lastSeq = 0;

    const media = window.matchMedia("(prefers-color-scheme: light)");
    const onThemeChange = () => host.onhostcontextchanged?.({ theme: currentTheme() });
    media.addEventListener("change", onThemeChange);

    const events = new EventSource(view === "tower" ? "/api/events?view=tower" : "/api/events");
    events.onopen = () => {
      setApp(host);
      setError(null);
      if (view === "tower") host.onrefresh?.();
    };
    events.onerror = () => {
      const failure = new Error("Conexão com o servidor perdida. Tentando reconectar…");
      setError(failure);
      host.onerror?.(failure);
    };
    events.addEventListener("toolresult", (event) => {
      try {
        const { instance, seq, result } = JSON.parse((event as MessageEvent<string>).data) as { instance: string; seq: number; result: CallToolResult };
        // Ao reconectar o servidor reenvia o último estado; só processa o que é novo.
        if (instance === lastInstance && seq <= lastSeq) return;
        lastInstance = instance;
        lastSeq = seq;
        host.ontoolresult?.(result);
      } catch (failure) {
        host.onerror?.(failure);
      }
    });
    events.addEventListener("tower-refresh", (event) => {
      try {
        const { gapId } = JSON.parse((event as MessageEvent<string>).data);
        host.onrefresh?.(typeof gapId === "string" ? gapId : undefined);
      } catch (failure) {
        host.onerror?.(failure);
      }
    });

    return () => {
      events.close();
      media.removeEventListener("change", onThemeChange);
    };
  }, [view, enabled]);

  return { app: enabled ? app : null, error };
}
