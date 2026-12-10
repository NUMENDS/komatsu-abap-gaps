import { useEffect, useRef, useState } from "react";
import type { TaskAction } from "../../src/shared-gap-ui";
import { useWizardHost } from "../../src/wizard-host";
import { submitTaskAction } from "../../src/factory-api";
import { closeTower, listGaps, listPendingChanges, loadGap, requestCommit, startGap, submitGapAction } from "./tower-data";
import type { CommitScope } from "./tower-commit";
import type { GapAction, GapCardData, GapDetailData, GapSection } from "./tower-data";

function message(error: unknown): string {
  return error instanceof Error ? error.message : "Não foi possível concluir a ação.";
}

export function useControlTower() {
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [gaps, setGaps] = useState<GapCardData[] | null>(null);
  const [{ gapId, section }, setNavigation] = useState<{ gapId: string | null; section: GapSection }>(() => ({
    gapId: new URLSearchParams(location.search).get("gap"),
    section: "overview"
  }));
  const [detail, setDetail] = useState<GapDetailData | null>(null);
  const [refresh, setRefresh] = useState(0);
  const [problem, setProblem] = useState("");
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);
  const [closed, setClosed] = useState(false);
  const inFlight = useRef(false);
  const refreshView = () => setRefresh((value) => value + 1);
  const { app } = useWizardHost({
    view: "tower",
    enabled: !closed,
    onAppCreated(host) {
      setTheme(host.getHostContext().theme);
      host.onhostcontextchanged = (context) => setTheme(context.theme);
      host.onrefresh = (focusGap) => {
        if (focusGap) {
          setNavigation((current) => current.gapId === focusGap ? current : { gapId: focusGap, section: "overview" });
        }
        refreshView();
      };
    }
  });

  useEffect(() => {
    if (!app) return;
    let cancelled = false;
    listGaps(app).then((data) => {
      if (!cancelled) setGaps(data);
    }).catch((error: unknown) => {
      if (!cancelled) setProblem(message(error));
    });
    return () => { cancelled = true; };
  }, [app, refresh]);

  useEffect(() => {
    if (!app || !gapId) return;
    let cancelled = false;
    loadGap(app, gapId).then((data) => {
      if (!cancelled) setDetail(data);
    }).catch((error: unknown) => {
      if (!cancelled) setProblem(message(error));
    });
    return () => { cancelled = true; };
  }, [app, gapId, refresh]);

  function navigate(id: string | null, next: GapSection = "overview") {
    setNavigation({ gapId: id, section: next });
    setFeedback("");
    setProblem("");
  }

  function setSection(next: GapSection) {
    setNavigation((current) => ({ ...current, section: next }));
  }

  async function run(action: () => Promise<void>, success: string, reload = false): Promise<boolean> {
    if (inFlight.current) return false;
    inFlight.current = true;
    setBusy(true);
    setProblem("");
    setFeedback("");
    try {
      await action();
      if (reload) refreshView();
      setFeedback(success);
      return true;
    } catch (error) {
      setProblem(message(error));
      return false;
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  return {
    gaps, gapId, detail: detail?.gapId === gapId ? detail : null, section, theme, problem, feedback, busy, closed,
    connected: Boolean(app), navigate, setSection,
    reload: () => { setProblem(""); refreshView(); },
    close: () => app && run(async () => {
      await closeTower(app);
      setClosed(true);
      window.close();
    }, ""),
    newGap: () => app && run(() => startGap(app), "Abertura do Factory Wizard solicitada no chat."),
    pendingChanges: () => app ? listPendingChanges(app) : Promise.reject(new Error("Control Tower desconectada.")),
    commit: (scope: CommitScope, gapIds: string[]) => app
      ? run(() => requestCommit(app, scope, gapIds), "Commit solicitado ao agente pela skill /adeus.")
      : Promise.resolve(false),
    submit: (action: GapAction) => app && gapId
      ? run(() => submitGapAction(app, gapId, action), "Solicitação enviada ao agente.")
      : Promise.resolve(false),
    task: (taskId: string, action: TaskAction, note?: string) => app && gapId
      ? run(() => submitTaskAction(app, gapId, taskId, action, note), "Ação registrada.", true)
      : Promise.resolve(false)
  };
}
