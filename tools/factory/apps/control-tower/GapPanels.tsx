import { useId, useState } from "react";
import { readAnalysisDraft, writeAnalysisDraft } from "../../src/analysis-draft";
import { GapStageList, useGapStageExpansion } from "../../src/GapStageList";
import { MarkdownPreview, stageProgress } from "../../src/shared-gap-ui";
import type { TaskAction, ThemeColors } from "../../src/shared-gap-ui";
import type { GapAction, GapDetailData } from "./tower-data";
import { currentStageLabel, getTowerStages } from "./tower-data";
import { GapProgress, StageArtifacts } from "./GapProgress";

type PanelProps = {
  gap: GapDetailData;
  busy: boolean;
  submit: (input: GapAction) => Promise<boolean>;
};

export function PlanPanel({ gap, colors, busy, submit }: PanelProps & { colors: ThemeColors }) {
  const noteId = useId();
  const [adjusting, setAdjusting] = useState(false);
  const [note, setNote] = useState("");
  const [approvedRevision, confirm] = useState<string | null>(null);
  const { planMarkdown, revision, planApproved } = gap;
  if (!planMarkdown || !revision) return <p className="ct-muted">O plano de desenvolvimento ainda não está disponível.</p>;

  async function requestChanges() {
    if (!revision || !note.trim()) return;
    if (await submit({ action: "request_plan_changes", revision, requestedChanges: note.trim() })) {
      setNote("");
      setAdjusting(false);
    }
  }

  async function approve() {
    if (revision && approvedRevision === revision && await submit({ action: "approve_development_plan", revision, explicitApproval: true })) {
      confirm(null);
    }
  }

  return <>
    <h3>Plano de desenvolvimento</h3>
    <MarkdownPreview markdown={planMarkdown} colors={colors} />
    {!planApproved && <label className="ct-check">
      <input type="checkbox" checked={approvedRevision === revision} onChange={(event) => confirm(event.target.checked ? revision : null)} />
      Aprovo explicitamente esta versão do plano.
    </label>}
    <div className="ct-actions">
      {!planApproved && <button type="button" className="ct-primary" disabled={busy || approvedRevision !== revision} onClick={() => void approve()}>Aprovar plano</button>}
      {!adjusting && <button type="button" className="ct-secondary" disabled={busy} onClick={() => setAdjusting(true)}>Solicitar ajuste</button>}
    </div>
    {adjusting && <div className="ct-form-item">
      <label htmlFor={noteId}>O que precisa mudar no plano?</label>
      <textarea id={noteId} value={note} maxLength={4000} onChange={(event) => setNote(event.target.value)} />
      <div className="ct-actions">
        <button type="button" className="ct-primary" disabled={busy || !note.trim()} onClick={() => void requestChanges()}>Enviar ajuste</button>
        <button type="button" className="ct-secondary" onClick={() => setAdjusting(false)}>Cancelar</button>
      </div>
    </div>}
  </>;
}

export function AnalysisPanel({ gap, busy, submit }: PanelProps) {
  const [draft, setDraft] = useState(() => readAnalysisDraft(gap.gapId));
  const displayed = Object.fromEntries(gap.analysisQuestions.map((question) => [question.id, question]));
  const ids = [...new Set([...gap.analysisQuestions.map((question) => question.id), ...Object.keys(gap.specAnswers)])];
  const changes = Object.fromEntries(Object.entries(draft).filter(([id, answer]) => answer !== (gap.specAnswers[id] ?? "")));
  const missing = gap.analysisQuestions.some((question) => question.required && !(draft[question.id] ?? gap.specAnswers[question.id] ?? "").trim());

  function updateAnswer(id: string, answer: string) {
    const next = { ...changes, [id]: answer };
    if (answer === (gap.specAnswers[id] ?? "")) delete next[id];
    setDraft(next);
    writeAnalysisDraft(gap.gapId, next);
  }

  return <>
    <h3>Perguntas e respostas da análise</h3>
    {ids.length ? <form onSubmit={(event) => {
      event.preventDefault();
      if (!missing && Object.keys(changes).length > 0) void submit({ action: "submit_analysis_answers", answers: changes });
    }}>
      {ids.map((id) => <label key={id} className="ct-form-item">
        <strong>{displayed[id]?.label ?? id.replaceAll("_", " ")}{displayed[id]?.required && " *"}</strong>
        {displayed[id]?.details && <span className="ct-muted">{displayed[id].details}</span>}
        <textarea value={draft[id] ?? gap.specAnswers[id] ?? ""}
          required={displayed[id]?.required} maxLength={10000}
          onChange={(event) => updateAnswer(id, event.target.value)} />
      </label>)}
      <button type="submit" className="ct-primary" disabled={busy || missing || !Object.keys(changes).length}>Enviar respostas</button>
    </form> : <p className="ct-muted">Nenhuma pergunta ou resposta registrada.</p>}
  </>;
}

export function TasksPanel({ gap, colors, busy, selectedStage, onAction }: {
  gap: GapDetailData;
  colors: ThemeColors;
  busy: boolean;
  selectedStage?: string;
  onAction: (id: string, action: TaskAction, note?: string) => Promise<boolean>;
}) {
  const expansion = useGapStageExpansion();
  const artifacts = gap.progress?.artifacts ?? [];
  const stageNotes = Object.fromEntries(artifacts.map((stage) => [stage.number, <StageArtifacts key={stage.number} stage={stage} />]));
  const stageDeliveries = Object.fromEntries(artifacts.map((stage) => [stage.number, stage.deliveries?.length ?? 0]));
  const unmapped = artifacts.filter((artifact) => !gap.stages.some((stage) => stage.number === artifact.number));
  const activity = gap.progress?.laterActivity;
  const stageProgressOverrides = Object.fromEntries(
    getTowerStages(gap).filter((stage) => stage.progress !== stage.officialStatus).map((stage) => [stage.number, stage.progress])
  );
  const activeStage = gap.stages.find((stage) => stage.number === activity?.number)?.number
    ?? artifacts.filter((artifact) => Number(artifact.number) > (gap.currentStage ?? -1)
      && gap.stages.some((stage) => stage.number === artifact.number)).at(-1)?.number;
  const [defaultStage] = useState(() => selectedStage ?? activeStage
    ?? gap.stages.find((stage) => Number(stage.number) === gap.currentStage)?.number
    ?? gap.stages.find((stage) => stageProgress(stage.status) === "inProgress")?.number
    ?? null);

  return <>
    <h3>Tarefas por etapa</h3>
    <p className="ct-muted">Etapa oficial · {currentStageLabel(gap)}</p>
    <GapProgress progress={gap.progress} showBlockers />
    {unmapped.map((stage) => <StageArtifacts key={stage.number} stage={stage} />)}
    <GapStageList gap={gap} colors={colors} expansion={expansion}
      defaultOpenStage={selectedStage ?? defaultStage} focusStage={selectedStage}
      stageProgressOverrides={stageProgressOverrides} stageNotes={stageNotes} stageDeliveries={stageDeliveries}
      isTaskBusy={() => busy} onTaskAction={onAction} />
  </>;
}
