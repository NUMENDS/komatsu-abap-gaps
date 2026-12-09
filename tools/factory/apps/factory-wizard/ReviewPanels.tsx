import { GapStageList } from "../../src/GapStageList";
import { MarkdownPreview, capitalizeInitial, gapTheme } from "../../src/shared-gap-ui";
import type { WizardView } from "./use-factory-wizard";
import type { Question } from "./wizard-model";
import { BackButton, FieldError, GapContext, WizardNotice, WizardPanel, WorkflowActions } from "./WizardChrome";

function AnswerField({ question, value, onChange, error }: {
  question: Question;
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  const id = `answer-${question.id}`;
  const control = { id, value, "aria-required": question.required, "aria-invalid": Boolean(error) };
  const options = question.kind === "boolean" ? [{ value: "sim", label: "Sim" }, { value: "não", label: "Não" }]
    : question.options?.map((option) => ({ value: option, label: option })) ?? [];
  return <div className="fw-question">
    <label htmlFor={id} className="fw-field-label">{capitalizeInitial(question.label)}{question.required && " *"}</label>
    {question.details && <p className="fw-muted fw-preserve-lines">{capitalizeInitial(question.details)}</p>}
    {question.kind === "select" || question.kind === "boolean"
      ? <select {...control} onChange={(event) => onChange(event.target.value)}>
        <option value="">Selecione uma resposta</option>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      : question.kind === "text"
        ? <input {...control} onChange={(event) => onChange(event.target.value)} />
        : <textarea {...control} onChange={(event) => onChange(event.target.value)} />}
    <FieldError message={error} />
  </div>;
}

export function AnalysisPanel({ model }: { model: WizardView }) {
  const { workflow } = model.state;
  const knownQuestions = new Set(workflow.questions.map((question) => question.id));
  const extraAnswers: Question[] = Object.keys(model.answers).filter((id) => !knownQuestions.has(id))
    .map((id) => ({ id, label: id.replaceAll("_", " "), kind: "textarea", required: false }));
  const questions = [...workflow.questions, ...extraAnswers];
  const canViewPlan = Boolean(workflow.planMarkdown || model.selectedGap?.planMarkdown);
  return <>
    <GapContext gap={model.selectedGap} stage={workflow.currentStage} />
    <BackButton onClick={() => model.navigate("documents")} />
    {workflow.summary && <WizardPanel title="Resumo da análise"><p>{capitalizeInitial(workflow.summary)}</p></WizardPanel>}
    {workflow.findings.length > 0 && <WizardPanel title="Definições identificadas">
      <ul className="fw-findings">{workflow.findings.map((finding, index) => <li key={`${finding.label}-${index}`}>
        <strong>{capitalizeInitial(finding.label)}:</strong>{" "}
        {finding.status === "confirmed" ? capitalizeInitial(finding.value ?? "")
          : finding.status === "uncertain" ? `Precisa de confirmação${finding.value ? ` · ${capitalizeInitial(finding.value)}` : ""}`
            : "Não identificado na documentação"}
        {finding.source && <small className="fw-muted">Fonte: {finding.source}</small>}
      </li>)}</ul>
    </WizardPanel>}
    {questions.length > 0 ? <WizardPanel title="Perguntas e respostas da análise"
      accessory={<span className="fw-badge">{questions.length} {questions.length === 1 ? "item" : "itens"}</span>}>
      {questions.map((question) => <AnswerField key={question.id} question={question} value={model.answers[question.id] ?? ""}
        error={model.fieldErrors[question.id]} onChange={(value) => model.updateAnswer(question.id, value)} />)}
      {model.answersDirty && <div className="fw-actions">
        <button type="button" className="factory-button factory-primary" disabled={model.busy || model.waitingForAgent}
          onClick={() => void model.submitAnswers()}>{model.busy ? "Salvando respostas…" : "Salvar alterações e continuar"}</button>
      </div>}
    </WizardPanel> : <WizardNotice>Nenhuma pergunta foi registrada para este GAP.</WizardNotice>}
    {!model.answersDirty && (canViewPlan || Boolean(model.selectedGap?.stages.length)) && <div className="fw-actions">
      {canViewPlan && <button type="button" className="factory-button" onClick={() => model.navigate("plan_review")}>Visualizar plano</button>}
      {Boolean(model.selectedGap?.stages.length) && <button type="button" className="factory-button" onClick={() => model.navigate("execution")}>Ver etapas do GAP</button>}
    </div>}
    <WorkflowActions model={model} />
  </>;
}

export function PlanPanel({ model }: { model: WizardView }) {
  const { workflow } = model.state;
  const markdown = workflow.planMarkdown ?? model.selectedGap?.planMarkdown ?? "";
  const busy = model.busy || model.waitingForAgent;
  return <>
    <GapContext gap={model.selectedGap} stage={workflow.currentStage} />
    <BackButton onClick={model.goBackToPreviousStep} />
    <WizardPanel title="Plano de desenvolvimento" accessory={<span className="fw-badge" data-status={model.planApproved ? "approved" : "pending"}>
      {model.planApproved ? "Aprovado" : "Aguardando aprovação"}
    </span>}>
      <code className="fw-muted">{workflow.planPath ?? "01_analise/DEVELOPMENT_PLAN.md"}</code>
      {markdown ? <MarkdownPreview markdown={markdown} colors={gapTheme(model.theme)} />
        : <WizardNotice kind="warning">O plano de desenvolvimento ainda não está disponível.</WizardNotice>}
    </WizardPanel>
    {model.planApproved ? <WizardNotice kind="success">Plano aprovado.</WizardNotice> : <WizardPanel title="Revisar plano">
      <label className="fw-field">Observações ou ajustes solicitados
        <textarea value={model.planChangeRequest} onChange={(event) => model.setPlanChangeRequest(event.target.value)}
          placeholder="Descreva o que precisa ser corrigido no plano." />
      </label>
      <FieldError message={model.fieldErrors.planChangeRequest} />
      <label className="fw-check"><input type="checkbox" checked={model.approvalConfirmed}
        onChange={(event) => model.setApprovalConfirmed(event.target.checked)} />Aprovo explicitamente este plano de desenvolvimento.</label>
      <FieldError message={model.fieldErrors.approval} />
      <div className="fw-actions">
        <button type="button" className="factory-button" disabled={busy} onClick={() => void model.requestPlanChanges()}>Solicitar ajuste</button>
        <button type="button" className="factory-button factory-primary"
          disabled={busy || !model.approvalConfirmed || model.serverBlockingMessages.length > 0}
          onClick={() => void model.approvePlan()}>Aprovar plano</button>
      </div>
      <p className="fw-muted">A sincronização com o Jira ocorre depois da aprovação explícita.</p>
    </WizardPanel>}
  </>;
}

export function ExecutionPanel({ model }: { model: WizardView }) {
  const { workflow } = model.state;
  return <>
    <GapContext gap={model.selectedGap} stage={workflow.currentStage} />
    <BackButton onClick={model.goBackToPreviousStep} />
    {model.selectedGap && <WizardPanel title="Etapas do GAP">
      <GapStageList gap={model.selectedGap} colors={gapTheme(model.theme)} expansion={model.stageExpansion}
        isTaskBusy={(taskId) => model.taskBusy === taskId} taskErrors={model.taskErrors} onTaskAction={model.runTaskAction} />
    </WizardPanel>}
    {(workflow.summary || workflow.dependencies.length > 0) && <WizardPanel title="Resumo da etapa">
      {workflow.summary && <p>{capitalizeInitial(workflow.summary)}</p>}
      {workflow.dependencies.length > 0 && <ul className="fw-findings">
        {workflow.dependencies.map((dependency, index) => <li key={index}>{dependency}</li>)}
      </ul>}
    </WizardPanel>}
    <WorkflowActions model={model} />
    {workflow.availableActions.length === 0 && <WizardNotice>Nenhuma ação adicional disponível para esta etapa.</WizardNotice>}
  </>;
}
