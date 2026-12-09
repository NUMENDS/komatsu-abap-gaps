import type { TowerProgress } from "./tower-progress";

export function GapProgress({ progress, showBlockers = false, showActivity = true }: {
  progress?: TowerProgress;
  showBlockers?: boolean;
  showActivity?: boolean;
}) {
  if (!progress) return null;
  const { laterActivity, artifacts, blockers, humanReason, gatePassed } = progress;
  const hasBlockers = blockers.length > 0 || Boolean(humanReason);
  const showGate = showBlockers && gatePassed !== null;
  if (!(showActivity && laterActivity) && !artifacts.length && !hasBlockers && !showGate) return null;

  return <div className="ct-work-signals">
    {showActivity && laterActivity && <div>
      <strong>Trabalho registrado em {laterActivity.name}</strong>
      {showBlockers && <div className="ct-muted">
        {laterActivity.source === "tasks" ? "Há tarefas com atividade registrada nesta etapa." : "Há atividade registrada pelo orquestrador nesta etapa."}
      </div>}
    </div>}
    {artifacts.length > 0 && <div className="ct-muted">Arquivos encontrados em {artifacts.map((stage) => stage.name).join(", ")}.</div>}
    {showGate && <div className={gatePassed ? "ct-muted" : "ct-attention"}>
      {gatePassed ? "Gate da etapa oficial aprovado." : "Gate da etapa oficial sem aprovação registrada."}
    </div>}
    {!showBlockers && hasBlockers && <div className="ct-attention">Há pendências registradas.</div>}
    {showBlockers && hasBlockers && <div className="ct-attention">
      <strong>Pendências registradas</strong>
      {blockers.length > 0 && <ul>{blockers.map((blocker, index) => <li key={index}>{blocker}</li>)}</ul>}
      {humanReason && !blockers.includes(humanReason) && <div>{humanReason}</div>}
    </div>}
  </div>;
}

export function StageArtifacts({ stage }: { stage: TowerProgress["artifacts"][number] }) {
  return <div className="ct-stage-artifacts">
    {(stage.deliveries?.length ?? 0) > 0 && <>
      <strong>Entregas documentais · {stage.name}</strong>
      <ul className="ct-deliveries">
        {stage.deliveries.map((delivery) => <li key={delivery.title}>
          <span className="ct-delivery-check"><span aria-hidden="true">✓ </span>{delivery.title} · entrega concluída</span>
          <ul>{delivery.files.map((file) => <li key={file}><code>{file}</code></li>)}</ul>
        </li>)}
      </ul>
    </>}
    {stage.files.length > 0 && <>
      <strong>Outros arquivos encontrados · {stage.name}</strong>
      <ul>{stage.files.map((file) => <li key={file}><code>{file}</code></li>)}</ul>
    </>}
  </div>;
}
