import { useState } from "react";
import { FactoryPanel, FactoryShell } from "../../src/FactoryShell";
import { gapTheme, stageProgressLabel, stageWorkLabel } from "../../src/shared-gap-ui";
import { CommitAction } from "./CommitAction";
import { AnalysisPanel, PlanPanel, TasksPanel } from "./GapPanels";
import { GapProgress } from "./GapProgress";
import { currentStageLabel, filterGaps, formatDate, gapTitle, getTowerStages } from "./tower-data";
import type { GapCardData, GapDetailData, GapFilter, GapSection } from "./tower-data";
import { useControlTower } from "./use-control-tower";
import { TowerMark } from "./TowerMark";
import "./control-tower.css";

const filters: Array<{ value: GapFilter; label: string }> = [
  { value: "open", label: "Em aberto" },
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
  const stages = getTowerStages(gap);
  const completed = stages.filter((stage) => stage.progress === "completed").length;
  const inProgress = stages.filter((stage) => stage.progress === "inProgress");
  const hasStageDetails = gap.hasTasks || Boolean(gap.progress?.artifacts.length);
  const primary = hasStageDetails ? "tasks" : "plan";
  const action = hasStageDetails ? "Ver etapas" : gap.planApproved === false ? "Revisar plano" : "Ver plano";
  return <article className="ct-card">
    <div className="ct-meta"><code>{gap.gapId}</code><PlanBadge approved={gap.planApproved} /></div>
    <h2>{gapTitle(gap)}</h2>
    <div className="ct-meta ct-stage">
      <strong>Etapa oficial · {currentStageLabel(gap)}</strong>
      <span>{stages.length ? `${completed} de ${stages.length} etapas concluídas` : "Sem etapas detalhadas"}</span>
    </div>
    {stages.length > 0 && <div className="ct-progress" aria-hidden="true">
      {stages.map((stage) => <span key={stage.number} data-progress={stage.progress} />)}
    </div>}
    {inProgress.length > 0 && <div className="ct-active-stages">
      <span>Em andamento</span>
      <ul>{inProgress.map((stage) => <li key={stage.number}>{stage.name}</li>)}</ul>
    </div>}
    <GapProgress progress={gap.progress}
      showActivity={!inProgress.some((stage) => stage.number === gap.progress?.laterActivity?.number)} />
    <div className="ct-card-footer">
      <span>{gap.jiraEpic ? `Épico ${gap.jiraEpic.key}` : "Sem épico"}</span>
      <div className="ct-actions">
        <button type="button" className="ct-text-action" aria-label={`Ver detalhes de ${gap.gapId}`} onClick={() => open("overview")}>Detalhes</button>
        <button type="button" className="ct-text-action ct-main-link" aria-label={`${action} de ${gap.gapId}`} onClick={() => open(primary)}>{action} <span aria-hidden="true">→</span></button>
      </div>
    </div>
  </article>;
}

function Overview({ gap, openStage }: { gap: GapDetailData; openStage: (stage: string) => void }) {
  const link = gap.jiraEpic?.url;
  const safeLink = link && /^https?:\/\//i.test(link) ? link : null;
  const stages = getTowerStages(gap);
  return <>
    <dl className="ct-facts">
      <div><dt>Etapa oficial</dt><dd>{currentStageLabel(gap)}</dd></div>
      <div><dt>Épico Jira</dt><dd>{safeLink
        ? <a href={safeLink} target="_blank" rel="noreferrer">{gap.jiraEpic?.key}</a>
        : gap.jiraEpic?.key ?? "Sem épico"}</dd></div>
      <div><dt>Histórias vinculadas</dt><dd>{gap.jiraStoryCount ?? "—"}</dd></div>
      <div><dt>Atualizado em</dt><dd>{formatDate(gap.updatedAt)}</dd></div>
    </dl>
    <GapProgress progress={gap.progress} showBlockers />
    <h3>Etapas do GAP</h3>
    {stages.length === 0 ? <p className="ct-muted">Etapas ainda não detalhadas.</p> : <ol className="ct-stages">
      {stages.map((stage) => <li key={stage.number} data-progress={stage.progress}
        aria-current={Number(stage.number) === gap.currentStage ? "step" : undefined}>
        <button type="button" className="ct-stage-link" onClick={() => openStage(stage.number)}>
          <span><strong>{stage.name}</strong><span aria-hidden="true">↗</span></span>
          <span className="ct-sr-only">Abrir tarefas desta etapa</span>
          <small>{stage.artifacts?.deliveries?.length && stage.progress === stage.officialStatus ? "Oficial: " : ""}{stageWorkLabel(stage.progress, stage.officialStatus)}
            {stage.progress !== stage.officialStatus && ` · Oficial: ${stageProgressLabel(stage.officialStatus)}`}
          </small>
          {stage.percent !== null && stage.tasks
            ? <span className="ct-stage-completion">
              <small>{stage.tasks.completed}/{stage.tasks.total} tarefas</small>
              <strong>{stage.percent}%</strong>
              <progress className="ct-stage-meter" value={stage.percent} max={100} aria-label="Tarefas concluídas" />
            </span>
            : !stage.artifacts?.deliveries?.length && <small className="ct-muted">Sem tarefas cadastradas</small>}
          {stage.artifacts?.deliveries?.map((delivery) => <small className="ct-delivery-check" key={delivery.title}>
            <span aria-hidden="true">✓ </span>{delivery.title} · entrega concluída
          </small>)}
          {Boolean(stage.artifacts?.files.length) && <small className="ct-signal-label">Arquivos encontrados</small>}
        </button>
      </li>)}
    </ol>}
  </>;
}

export function ControlTower() {
  const tower = useControlTower();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<GapFilter>("open");
  const [targetStage, setTargetStage] = useState<{ gapId: string; number: string } | null>(null);
  const gaps = tower.gaps ?? [];
  const visible = filterGaps(gaps, query, filter);
  const colors = gapTheme(tower.theme);
  const detail = tower.detail;

  if (tower.closed) return <FactoryShell className="control-tower" title="Control Tower" mark={<TowerMark />}>
    <p className="ct-message" role="status">Sessão encerrada. Você já pode fechar esta aba.</p>
  </FactoryShell>;

  return <FactoryShell className="control-tower" title="Control Tower" mark={<TowerMark />} actions={<>
    {tower.gaps && <p className="ct-total"><strong>{gaps.length}</strong> {gaps.length === 1 ? "GAP no projeto" : "GAPs no projeto"}</p>}
    <button type="button" className="factory-button factory-primary" onClick={() => void tower.newGap()} disabled={!tower.connected || tower.busy}>+ Novo GAP</button>
    <CommitAction gaps={gaps} disabled={!tower.connected || tower.busy} load={tower.pendingChanges} submit={tower.commit} />
    <button type="button" className="factory-button factory-header-link" onClick={() => void tower.close()}
      disabled={!tower.connected || tower.busy}>Encerrar</button>
  </>}>
      {tower.problem && <div className="ct-message" role="alert">{tower.problem}</div>}
      {tower.feedback && <p className="ct-message" role="status">{tower.feedback}</p>}
      <div className="ct-toolbar">
        {tower.gapId
          ? <button type="button" className="ct-text-action" onClick={() => { setTargetStage(null); tower.navigate(null); }}>← Voltar aos GAPs</button>
          : tower.gaps && <div className="ct-actions" role="group" aria-label="Filtros de GAPs">
            {filters.map(({ value, label }) => <button key={value} className="ct-filter" type="button"
              aria-pressed={filter === value} onClick={() => setFilter(value)}>{label} <small>{filterGaps(gaps, "", value).length}</small></button>)}
          </div>}
        <div className="ct-toolbar-actions">
          <button type="button" className="factory-button ct-refresh" title="Atualizar" aria-label="Atualizar"
            onClick={tower.reload} disabled={!tower.connected}>
            <span aria-hidden="true">⟳</span>
          </button>
          {!tower.gapId && tower.gaps && <input type="search" value={query} onChange={(event) => setQuery(event.target.value)}
            aria-label="Buscar por GAP, nome ou épico" placeholder="Buscar GAP, nome ou épico" />}
        </div>
      </div>
      {tower.gapId ? <>
        {detail ? <FactoryPanel className="ct-panel" aria-labelledby="ct-detail-title" key={detail.gapId}>
          <div className="ct-meta"><code>{detail.gapId}</code><PlanBadge approved={detail.planApproved} /></div>
          <h2 id="ct-detail-title">{gapTitle(detail)}</h2>
          <nav className="ct-tabs" aria-label="Seções do GAP">
            {sections.map(({ value, label }) => <button className="ct-filter" key={value} type="button"
              aria-current={tower.section === value ? "page" : undefined}
              onClick={() => { setTargetStage(null); tower.setSection(value); }}>{label}</button>)}
          </nav>
          {tower.section === "overview" && <Overview gap={detail} openStage={(number) => {
            setTargetStage({ gapId: detail.gapId, number });
            tower.setSection("tasks");
          }} />}
          {tower.section === "plan" && <PlanPanel gap={detail} colors={colors} busy={tower.busy} submit={tower.submit} />}
          {tower.section === "analysis" && <AnalysisPanel gap={detail} busy={tower.busy} submit={tower.submit} />}
          {tower.section === "tasks" && <TasksPanel gap={detail} colors={colors} busy={tower.busy}
            selectedStage={targetStage?.gapId === detail.gapId ? targetStage.number : undefined} onAction={tower.task} />}
        </FactoryPanel> : !tower.problem && <p role="status">Carregando {tower.gapId}…</p>}
      </> : tower.gaps ? <>
        {visible.length ? <section className="ct-grid" aria-label="GAPs do projeto">
          {visible.map((gap) => <GapCard key={gap.gapId} gap={gap} open={(section) => tower.navigate(gap.gapId, section)} />)}
        </section> : <p className="ct-muted">{gaps.length ? "Nenhum GAP corresponde aos filtros." : "Nenhum GAP encontrado no projeto."}</p>}
      </> : !tower.problem && <p role="status">Carregando os GAPs do projeto…</p>}
  </FactoryShell>;
}
