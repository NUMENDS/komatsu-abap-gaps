import { useState } from "react";
import { gapTheme, stageProgress, stageProgressLabel } from "../shared-gap-ui";
import { AnalysisPanel, PlanPanel, TasksPanel } from "./GapPanels";
import { currentStageLabel, filterGaps, formatDate, gapTitle } from "./tower-data";
import type { GapCardData, GapDetailData, GapSection, PlanFilter } from "./tower-data";
import { useControlTower } from "./use-control-tower";
import "./control-tower.css";

const filters: Array<{ value: PlanFilter; label: string }> = [
  { value: "all", label: "Todos" },
  { value: "pending", label: "A aprovar" },
  { value: "approved", label: "Aprovados" }
];

const sections: Array<{ value: GapSection; label: string }> = [
  { value: "overview", label: "Visão geral" },
  { value: "plan", label: "Plano" },
  { value: "analysis", label: "Análise" },
  { value: "tasks", label: "Tarefas" }
];

function PlanBadge({ approved }: { approved: boolean | null }) {
  return <span className={`ct-badge ${approved === true ? "ct-approved" : approved === false ? "ct-pending" : ""}`}>
    {approved === true ? "Plano aprovado" : approved === false ? "Plano a aprovar" : "Plano sem status"}
  </span>;
}

function GapCard({ gap, open }: { gap: GapCardData; open: (section: GapSection) => void }) {
  const completed = gap.stages.filter((stage) => stageProgress(stage.status) === "completed").length;
  const primary = gap.hasTasks ? "tasks" : "plan";
  const action = gap.hasTasks ? "Ver tarefas" : gap.planApproved === false ? "Revisar plano" : "Ver plano";
  return <article className="ct-card">
    <div className="ct-meta"><code>{gap.gapId}</code><PlanBadge approved={gap.planApproved} /></div>
    <h2>{gapTitle(gap)}</h2>
    <div className="ct-meta ct-stage">
      <strong>{currentStageLabel(gap)}</strong>
      <span>{gap.stages.length ? `${completed} de ${gap.stages.length} concluídas` : "Sem etapas detalhadas"}</span>
    </div>
    {gap.stages.length > 0 && <div className="ct-progress" aria-hidden="true">
      {gap.stages.map((stage) => <span key={stage.number} data-progress={stageProgress(stage.status)} />)}
    </div>}
    <div className="ct-card-footer">
      <span>{gap.jiraEpic ? `Épico ${gap.jiraEpic.key}` : "Sem épico"}</span>
      <div className="ct-actions">
        <button type="button" className="ct-text-action" aria-label={`Ver detalhes de ${gap.gapId}`} onClick={() => open("overview")}>Detalhes</button>
        <button type="button" className="ct-text-action ct-main-link" aria-label={`${action} de ${gap.gapId}`} onClick={() => open(primary)}>{action} <span aria-hidden="true">→</span></button>
      </div>
    </div>
  </article>;
}

function Overview({ gap }: { gap: GapDetailData }) {
  const link = gap.jiraEpic?.url;
  const safeLink = link && /^https?:\/\//i.test(link) ? link : null;
  return <>
    <dl className="ct-facts">
      <div><dt>Etapa atual</dt><dd>{currentStageLabel(gap)}</dd></div>
      <div><dt>Épico Jira</dt><dd>{safeLink
        ? <a href={safeLink} target="_blank" rel="noreferrer">{gap.jiraEpic?.key}</a>
        : gap.jiraEpic?.key ?? "Sem épico"}</dd></div>
      <div><dt>Histórias vinculadas</dt><dd>{gap.jiraStoryCount ?? "—"}</dd></div>
      <div><dt>Atualizado em</dt><dd>{formatDate(gap.updatedAt)}</dd></div>
    </dl>
    <h3>Etapas do GAP</h3>
    {gap.stages.length === 0 ? <p className="ct-muted">Etapas ainda não detalhadas.</p> : <ol className="ct-stages">
      {gap.stages.map((stage) => {
        const progress = stageProgress(stage.status);
        return <li key={stage.number} data-progress={progress} aria-current={Number(stage.number) === gap.currentStage ? "step" : undefined}>
          <strong>{stage.name}</strong><small>{stageProgressLabel(progress)}</small>
        </li>;
      })}
    </ol>}
  </>;
}

export function ControlTower() {
  const tower = useControlTower();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<PlanFilter>("all");
  const gaps = tower.gaps ?? [];
  const visible = filterGaps(gaps, query, filter);
  const colors = gapTheme(tower.theme);
  const detail = tower.detail;

  return <main className="control-tower">
    <header className="ct-hero">
      <div><p className="ct-brand"><span aria-hidden="true">K</span> KOMATSU / FACTORY</p><h1>Control Tower</h1></div>
      <div className="ct-hero-actions">
        {tower.gaps && <p className="ct-total"><strong>{gaps.length}</strong> {gaps.length === 1 ? "GAP no projeto" : "GAPs no projeto"}</p>}
        <button type="button" className="ct-primary" onClick={() => void tower.newGap()} disabled={!tower.connected || tower.busy}>+ Novo GAP</button>
      </div>
    </header>
    <div className="ct-body">
      {tower.problem && <div className="ct-message" role="alert">{tower.problem} <button type="button" className="ct-text-action" onClick={tower.reload}>Atualizar</button></div>}
      {tower.feedback && <p className="ct-message" role="status">{tower.feedback}</p>}
      {tower.gapId ? <>
        <button type="button" className="ct-text-action ct-back" onClick={() => tower.navigate(null)}>← Voltar aos GAPs</button>
        {detail ? <section className="ct-panel" aria-labelledby="ct-detail-title" key={detail.gapId}>
          <div className="ct-meta"><code>{detail.gapId}</code><PlanBadge approved={detail.planApproved} /></div>
          <h2 id="ct-detail-title">{gapTitle(detail)}</h2>
          <nav className="ct-tabs" aria-label="Seções do GAP">
            {sections.map(({ value, label }) => <button className="ct-filter" key={value} type="button"
              aria-current={tower.section === value ? "page" : undefined} onClick={() => tower.setSection(value)}>{label}</button>)}
          </nav>
          {tower.section === "overview" && <Overview gap={detail} />}
          {tower.section === "plan" && <PlanPanel gap={detail} colors={colors} busy={tower.busy} submit={tower.submit} />}
          {tower.section === "analysis" && <AnalysisPanel gap={detail} busy={tower.busy} submit={tower.submit} />}
          {tower.section === "tasks" && <TasksPanel gap={detail} colors={colors} busy={tower.busy} onAction={tower.task} />}
        </section> : !tower.problem && <p role="status">Carregando {tower.gapId}…</p>}
      </> : tower.gaps ? <>
        <div className="ct-toolbar">
          <div className="ct-actions" role="group" aria-label="Situação do plano">
            {filters.map(({ value, label }) => <button key={value} className="ct-filter" type="button"
              aria-pressed={filter === value} onClick={() => setFilter(value)}>{label} <small>{filterGaps(gaps, "", value).length}</small></button>)}
          </div>
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)}
            aria-label="Buscar por GAP, nome ou épico" placeholder="Buscar GAP, nome ou épico" />
        </div>
        {visible.length ? <section className="ct-grid" aria-label="GAPs do projeto">
          {visible.map((gap) => <GapCard key={gap.gapId} gap={gap} open={(section) => tower.navigate(gap.gapId, section)} />)}
        </section> : <p className="ct-muted">{gaps.length ? "Nenhum GAP encontrado para esta busca." : "Nenhum GAP encontrado no projeto."}</p>}
      </> : !tower.problem && <p role="status">Carregando os GAPs do projeto…</p>}
    </div>
  </main>;
}
