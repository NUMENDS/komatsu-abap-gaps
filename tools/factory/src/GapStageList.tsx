import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { TaskRow, capitalizeInitial, progressColor, stageProgress, stageProgressFromTasks, stageProgressLabel } from "./shared-gap-ui";
import type { GapStage, TaskAction, ThemeColors } from "./shared-gap-ui";
import "./gap-stage-list.css";

export function useGapStageExpansion() {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  return {
    isOpen: (key: string, defaultOpen: boolean) => expanded[key] ?? defaultOpen,
    toggle: (key: string, defaultOpen: boolean) => {
      setExpanded((current) => ({ ...current, [key]: !(current[key] ?? defaultOpen) }));
    }
  };
}

type GapStageListProps = {
  gap: { gapId: string; currentStage: number | null; planApproved: boolean | null; stages: GapStage[] };
  colors: ThemeColors;
  expansion: ReturnType<typeof useGapStageExpansion>;
  isTaskBusy: (taskId: string) => boolean;
  taskErrors?: Record<string, string>;
  defaultOpenStage?: string | null;
  focusStage?: string;
  stageProgressOverrides?: Record<string, ReturnType<typeof stageProgress>>;
  stageNotes?: Record<string, ReactNode>;
  stageDeliveries?: Record<string, number>;
  onTaskAction: (taskId: string, action: TaskAction, note?: string) => Promise<boolean>;
};

export function GapStageList({
  gap, colors, expansion, isTaskBusy, taskErrors, defaultOpenStage, focusStage, stageProgressOverrides, stageNotes, stageDeliveries, onTaskAction
}: GapStageListProps) {
  const listId = useId();
  const focusedButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (focusStage !== undefined) focusedButton.current?.focus();
  }, [focusStage]);
  const allTasks = gap.stages.flatMap((stage) => stage.tasks ?? []);
  const current = gap.stages.find((stage) => Number(stage.number) === gap.currentStage)
    ?? gap.stages.find((stage) => stageProgress(stage.status) === "inProgress");
  const emptyStageMessage = gap.planApproved
    ? "As tarefas desta etapa ainda não foram detalhadas."
    : "As tarefas são detalhadas depois do aceite do plano de desenvolvimento.";

  if (!gap.stages.length) return <p style={{ color: colors.muted }}>Etapas ainda não detalhadas para este GAP.</p>;

  return <ol className="gap-stage-list" aria-label="Etapas do GAP">
    {gap.stages.map((stage) => {
      const officialProgress = stageProgress(stage.status);
      const tasks = stage.tasks ?? [];
      const done = tasks.filter((task) => stageProgress(task.status) === "completed").length;
      const progress = stageProgressOverrides?.[stage.number] ?? stageProgressFromTasks(tasks.length, done);
      const isCurrent = stage === current;
      const completed = progress === "completed";
      const currentHighlight = isCurrent && !completed;
      const currentBorder = completed ? colors.success : colors.accent;
      const openByDefault = defaultOpenStage === undefined ? isCurrent : defaultOpenStage === stage.number;
      const color = progress === "inProgress" ? colors.warning : progressColor(progress, colors);
      const deliveries = stageDeliveries?.[stage.number] ?? 0;
      const key = `${gap.gapId}:${stage.number}`;
      const panelId = `${listId}-${stage.number}`;
      const open = expansion.isOpen(key, openByDefault);

      return <li key={stage.number} className="gap-stage-item"
        style={{ borderColor: isCurrent ? currentBorder : colors.border, background: currentHighlight ? colors.surfaceRaised : undefined }}>
        <button type="button" className="gap-stage-toggle" ref={stage.number === focusStage ? focusedButton : undefined}
          aria-expanded={open} aria-controls={panelId} aria-current={isCurrent ? "step" : undefined}
          onClick={() => expansion.toggle(key, openByDefault)}>
          <span className="gap-stage-label">
            <span className="gap-stage-chevron" aria-hidden="true" style={{ color: colors.muted }}>{open ? "▾" : "▸"}</span>
            <span className="gap-stage-check" aria-hidden="true"
              style={{ borderColor: currentHighlight ? colors.accent : color, color: colors.accentText, background: completed ? color : undefined }}>
              {completed ? "✓" : ""}
            </span>
            <strong style={{ color: currentHighlight ? colors.warning : progress === "pending" ? colors.text : color }}>{capitalizeInitial(stage.name)}</strong>
          </span>
          <span className="gap-stage-summary">
            {tasks.length > 0 && <span className="gap-stage-count" style={{ color: colors.muted, borderColor: colors.border }}
              aria-label={`${done} de ${tasks.length} tarefas concluídas`}>{done}/{tasks.length}</span>}
            {deliveries > 0 && <span className="gap-stage-count" style={{ color: colors.success, borderColor: colors.border }}>
              ✓ {deliveries} {deliveries === 1 ? "entrega documental" : "entregas documentais"}
            </span>}
            <span className="gap-stage-status" style={{ color }}>
              {progress === "inProgress" && <span aria-hidden="true">⟳ </span>}
              {deliveries > 0 && progress === officialProgress ? "Oficial: " : ""}{stageProgressLabel(progress)}
            </span>
            {progress !== officialProgress && <span className="gap-stage-status" style={{ color: colors.muted }}>
              Oficial: {stageProgressLabel(officialProgress)}
            </span>}
          </span>
        </button>
        <div id={panelId} className="gap-stage-panel" hidden={!open}>
          {open && <>
            {stageNotes?.[stage.number]}
            {tasks.length > 0
              ? <ul className="gap-stage-tasks">{tasks.map((task) => <TaskRow key={task.id}
                  task={task} allTasks={allTasks} colors={colors} busy={isTaskBusy(task.id)}
                  error={taskErrors?.[task.id]} onAction={(action, note) => onTaskAction(task.id, action, note)} />)}</ul>
              : <p style={{ color: colors.muted }}>{deliveries > 0 ? "Nenhuma tarefa operacional cadastrada para esta etapa." : emptyStageMessage}</p>}
          </>}
        </div>
      </li>;
    })}
  </ol>;
}
