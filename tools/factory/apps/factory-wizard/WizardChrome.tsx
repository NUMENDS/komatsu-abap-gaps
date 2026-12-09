import type { ReactNode } from "react";
import { FactoryPanel } from "../../src/FactoryShell";
import { capitalizeInitial } from "../../src/shared-gap-ui";
import type { Gap, Screen, ValidationMessage, WizardState } from "./wizard-model";
import type { WizardView } from "./use-factory-wizard";

export function WizardPanel({ title, accessory, children }: { title: string; accessory?: ReactNode; children: ReactNode }) {
  return <FactoryPanel className="fw-panel">
    <div className="fw-panel-heading"><h2>{title}</h2>{accessory}</div>
    {children}
  </FactoryPanel>;
}

export function WizardNotice({ children, kind = "info" }: {
  children: ReactNode;
  kind?: ValidationMessage["severity"] | "success";
}) {
  return <p className="fw-notice" data-kind={kind} role={kind === "error" ? "alert" : "status"}>{children}</p>;
}

export function FieldError({ message }: { message?: string }) {
  return message ? <p className="fw-field-error" role="alert">{message}</p> : null;
}

export function WizardValidation({ messages }: { messages: ValidationMessage[] }) {
  return messages.map((item, index) => <WizardNotice key={`${item.field ?? "message"}-${index}`} kind={item.severity}>
    {capitalizeInitial(item.field ? `${item.field}: ${item.message}` : item.message)}
    {item.source && <small className="fw-muted">Fonte: {item.source}</small>}
  </WizardNotice>);
}

export function WizardNavigation({ screen, workflow, gap, navigate }: {
  screen: Screen;
  workflow: WizardState["workflow"];
  gap: Gap | null;
  navigate: (screen: Screen) => void;
}) {
  const steps: Array<{ id: Screen; title: string; enabled: boolean }> = [
    { id: "documents", title: "Documentação e Jira", enabled: true },
    { id: "analysis", title: "Análise", enabled: true },
    { id: "plan_review", title: "Plano", enabled: Boolean(workflow.planMarkdown || gap?.planMarkdown) },
    { id: "execution", title: "Etapas do GAP", enabled: Boolean(gap?.stages.length) }
  ];
  return <nav className="fw-navigation" aria-label="Etapas do Factory Wizard">
    {steps.map((step) => <button type="button" className="fw-tab" key={step.id}
      aria-current={screen === step.id ? "step" : undefined} disabled={!step.enabled} onClick={() => navigate(step.id)}>
      {step.title}
    </button>)}
  </nav>;
}

export function GapContext({ gap, stage }: { gap: Gap | null; stage?: string }) {
  if (!gap) return null;
  return <div className="fw-gap-context">
    <strong>{gap.gapId} · {gap.slug.replaceAll("-", " ")}</strong>
    <span className="fw-muted">{gap.stages.find((item) => Number(item.number) === gap.currentStage)?.name
      ?? capitalizeInitial(stage ?? gap.status ?? "Etapa não informada")}</span>
    {gap.jiraEpic && <span className="fw-badge">Épico {gap.jiraEpic.key}</span>}
  </div>;
}

export function BackButton({ onClick, label = "Voltar para etapa anterior" }: { onClick: () => void; label?: string }) {
  return <button type="button" className="factory-button fw-back" onClick={onClick}>← {label}</button>;
}

export function WorkflowActions({ model }: { model: Pick<WizardView, "state" | "busy" | "waitingForAgent" | "confirmations" | "setConfirmations" | "submitAction" | "fieldErrors"> }) {
  return model.state.workflow.availableActions.map((action) => <WizardPanel key={action.id} title={capitalizeInitial(action.label)}>
    {action.description && <p className="fw-muted">{capitalizeInitial(action.description)}</p>}
    {action.requiresConfirmation && <label className="fw-check">
      <input type="checkbox" checked={model.confirmations[action.id] ?? false}
        onChange={(event) => {
          const confirmed = event.target.checked;
          model.setConfirmations((current) => ({ ...current, [action.id]: confirmed }));
        }} />
      Confirmo esta ação
    </label>}
    <button type="button" className="factory-button factory-primary" onClick={() => void model.submitAction(action)}
      disabled={model.busy || model.waitingForAgent}>{capitalizeInitial(action.label)}</button>
    <FieldError message={model.fieldErrors[action.id]} />
  </WizardPanel>);
}
