import { useMemo, useRef, useState } from "react";
import { useWizardHost } from "../../src/wizard-host";
import { clearAnalysisDraft, readAnalysisDraft, writeAnalysisDraft } from "../../src/analysis-draft";
import { submitTaskAction } from "../../src/factory-api";
import { useGapStageExpansion } from "../../src/GapStageList";
import type { TaskAction } from "../../src/shared-gap-ui";
import { decodeWizardState, loadWizardGap, saveWizardEpic, sendWizardMessage, stageWizardFiles } from "./wizard-data";
import { assignedEpicsJql, changedAnalysisAnswers, isEpic, isProjectEpic, jiraProjectKeys, phaseToScreen, restoredScreen } from "./wizard-model";
import type { Action, Screen, WizardState } from "./wizard-model";

export function useFactoryWizard() {
  const [state, setState] = useState<WizardState | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [screen, setScreen] = useState<Screen>("start");
  const [workMode, setWorkMode] = useState<"new" | "continue">("new");
  const [selectedGapId, setSelectedGapId] = useState("");
  const [primaryFile, setPrimaryFile] = useState<File | null>(null);
  const [technicalFile, setTechnicalFile] = useState<File | null>(null);
  const [supportingFiles, setSupportingFiles] = useState<File[]>([]);
  const [replaceDocuments, setReplaceDocuments] = useState(false);
  const [replaceEpic, setReplaceEpic] = useState(false);
  const [selectedEpicKey, setSelectedEpicKey] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [savedAnswers, setSavedAnswers] = useState<Record<string, string>>({});
  const [confirmations, setConfirmations] = useState<Record<string, boolean>>({});
  const [approvalConfirmed, setApprovalConfirmed] = useState(false);
  const [planChangeRequest, setPlanChangeRequest] = useState("");
  const [busy, setBusy] = useState(false);
  const [waitingForAgent, setWaitingForAgent] = useState(false);
  const [analyzeSent, setAnalyzeSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const pendingDestination = useRef<"auto" | "documents" | "resume-gap" | "new-flow" | "answers-saved" | null>(null);
  const analyzeLocked = useRef(false);
  const hasState = useRef(false);
  const stageExpansion = useGapStageExpansion();
  const [taskBusy, setTaskBusy] = useState<string | null>(null);
  const [taskErrors, setTaskErrors] = useState<Record<string, string>>({});
  const lastGapId = useRef<string | null>(null);
  const activeEpicProcessKey = useRef("new");
  const assignedEpicLookupProcess = useRef<string | null>(null);

  const { app, error } = useWizardHost({
    appInfo: { name: "Komatsu Factory Wizard", version: "0.3.0" },
    capabilities: {},
    onAppCreated: (createdApp) => {
      const initialTheme = createdApp.getHostContext()?.theme;
      if (initialTheme === "light" || initialTheme === "dark") setTheme(initialTheme);
      createdApp.onhostcontextchanged = (context) => {
        if (context.theme === "light" || context.theme === "dark") setTheme(context.theme);
      };
      createdApp.ontoolresult = (result) => {
        const nextState = decodeWizardState(result);
        if (!nextState) return;
        if (nextState.tasksRefresh && hasState.current) {
          setState((current) => current && {
            ...current,
            gaps: current.gaps.map((gap) => {
              const refreshed = nextState.gaps.find((item) => item.gapId === gap.gapId);
              return refreshed ? { ...gap, stages: refreshed.stages } : gap;
            })
          });
          return;
        }
        hasState.current = true;
        setState(nextState);
        const indicatedEpic = nextState.workflow.jiraLookup;
        if (indicatedEpic?.key && isEpic(indicatedEpic.issueType) && (nextState.workflow.jiraEpics ?? nextState.workflow.jiraCards ?? []).some((epic) => epic.key === indicatedEpic.key && isEpic(epic.issueType))) {
          setSelectedEpicKey(indicatedEpic.key);
        }
        const destination = pendingDestination.current;
        const persistedAnswers = nextState.workflow.answers ?? {};
        let analysisDraft = readAnalysisDraft(nextState.selectedGapId);
        if (Object.entries(analysisDraft).every(([id, answer]) => persistedAnswers[id] === answer)) {
          clearAnalysisDraft(nextState.selectedGapId);
          analysisDraft = {};
        }
        if (destination === "answers-saved") {
          setAnswers(persistedAnswers);
          setSavedAnswers(persistedAnswers);
          clearAnalysisDraft(nextState.selectedGapId);
        } else if (lastGapId.current === nextState.selectedGapId) {
          setAnswers((current) => ({ ...persistedAnswers, ...analysisDraft, ...current }));
          setSavedAnswers(persistedAnswers);
        } else {
          setAnswers({ ...persistedAnswers, ...analysisDraft });
          setSavedAnswers(persistedAnswers);
        }
        lastGapId.current = nextState.selectedGapId;
        analyzeLocked.current = false;
        setAnalyzeSent(false);
        setWaitingForAgent(false);
        if (destination) {
          if (destination === "new-flow" && nextState.selectedGapId) {
            setSelectedGapId(nextState.selectedGapId);
            setWorkMode("continue");
          }
          setScreen(destination === "documents"
            ? "documents"
            : destination === "resume-gap" && nextState.workflow.phase === "analysis"
              ? "documents"
              : phaseToScreen(nextState.workflow.phase));
          pendingDestination.current = null;
        } else if (nextState.selectedGapId) {
          setSelectedGapId(nextState.selectedGapId);
          setWorkMode("continue");
          setScreen(restoredScreen(nextState));
        } else if (nextState.workflow.phase === "documents") {
          setWorkMode("new");
          setScreen("documents");
        } else {
          setScreen("start");
        }
      };
      createdApp.onerror = (appError) => console.error("Factory Wizard MCP App:", appError);
    }
  });

  const selectedGap = useMemo(
    () => state?.gaps.find((gap) => gap.gapId === selectedGapId) ?? null,
    [state, selectedGapId]
  );
  const answerChanges = changedAnalysisAnswers(savedAnswers, answers);
  const answersDirty = Object.keys(answerChanges).length > 0;

  async function runTaskAction(taskId: string, action: TaskAction, note?: string): Promise<boolean> {
    if (!app || !selectedGap || taskBusy) return false;
    setTaskBusy(taskId);
    setTaskErrors(({ [taskId]: _previous, ...rest }) => rest);
    try {
      await submitTaskAction(app, selectedGap.gapId, taskId, action, note);
      return true;
    } catch (failure) {
      setTaskErrors((current) => ({ ...current, [taskId]: failure instanceof Error ? failure.message : "Falha ao executar a ação." }));
      return false;
    } finally {
      setTaskBusy(null);
    }
  }

  function updateAnswer(questionId: string, value: string) {
    const nextAnswers = { ...answers, [questionId]: value };
    setAnswers(nextAnswers);
    writeAnalysisDraft(selectedGapId || null, nextAnswers);
    setFieldErrors((current) => ({ ...current, [questionId]: "" }));
  }

  const projectKeys = jiraProjectKeys(state?.gaps ?? []);
  const jiraEpics = (state?.workflow.jiraEpics ?? state?.workflow.jiraCards ?? [])
    .filter((item) => isEpic(item.issueType) && isProjectEpic(item.key, projectKeys));
  const serverBlockingMessages = state?.workflow.validationMessages.filter(
    (item) => item.blocking && item.severity === "error"
  ) ?? [];
  const planApproved = state?.workflow.planApproved ?? selectedGap?.planApproved ?? false;

  function resetDraft() {
    setPrimaryFile(null);
    setTechnicalFile(null);
    setSupportingFiles([]);
    setReplaceDocuments(false);
    setReplaceEpic(false);
    setSelectedEpicKey("");
    setAnswers({});
    setSavedAnswers({});
    setConfirmations({});
    setApprovalConfirmed(false);
    setPlanChangeRequest("");
    setFieldErrors({});
    setErrorMessage(null);
  }

  function backToChoice() {
    resetDraft();
    setWorkMode("new");
    setSelectedGapId("");
    analyzeLocked.current = false;
    setAnalyzeSent(false);
    setWaitingForAgent(false);
    setScreen("start");
  }

  function startNewGap() {
    resetDraft();
    setWorkMode("new");
    setSelectedGapId("");
    setScreen("documents");
    activeEpicProcessKey.current = "new";
    assignedEpicLookupProcess.current = Array.isArray(state?.workflow.jiraEpics ?? state?.workflow.jiraCards) ? "new" : null;
    if (assignedEpicLookupProcess.current !== "new") void loadAssignedEpics();
  }

  async function enterSelectedGap() {
    if (!selectedGap) {
      setErrorMessage("Selecione um GAP existente para continuar.");
      return;
    }
    setWorkMode("continue");
    resetDraft();
    setErrorMessage(null);
    setFieldErrors({});
    setSelectedEpicKey("");
    activeEpicProcessKey.current = `continue:${selectedGap.gapId}`;
    assignedEpicLookupProcess.current = Array.isArray(state?.workflow.jiraEpics ?? state?.workflow.jiraCards)
      ? activeEpicProcessKey.current
      : null;
    setBusy(true);
    try {
      if (!app) throw new Error("O servidor do wizard ainda não está conectado.");
      const nextState = await loadWizardGap(app, selectedGap.gapId);
      setState(nextState);
      setSelectedGapId(selectedGap.gapId);
      setWorkMode("continue");
      const persistedAnswers = nextState.workflow.answers ?? {};
      setAnswers({ ...persistedAnswers, ...readAnalysisDraft(selectedGap.gapId) });
      setSavedAnswers(persistedAnswers);
      lastGapId.current = selectedGap.gapId;
      setScreen(restoredScreen(nextState));
    } catch (failure) {
      setErrorMessage(failure instanceof Error ? failure.message : "Falha ao carregar o GAP.");
    } finally {
      setBusy(false);
    }
  }

  async function sendAgentMessage(message: string, destination: "auto" | "documents" | "resume-gap" | "new-flow" | "answers-saved" = "auto") {
    if (!app) return;
    setBusy(true);
    setErrorMessage(null);
    pendingDestination.current = destination;
    try {
      await sendWizardMessage(app, message);
      setWaitingForAgent(true);
    } catch (failure) {
      pendingDestination.current = null;
      setErrorMessage(failure instanceof Error ? failure.message : "Falha ao enviar solicitação.");
    } finally {
      setBusy(false);
    }
  }

  async function loadAssignedEpics() {
    const processKey = activeEpicProcessKey.current;
    if (assignedEpicLookupProcess.current === processKey) return;
    assignedEpicLookupProcess.current = processKey;
    const jql = assignedEpicsJql(projectKeys);
    const filter = jql
      ? `Use exatamente o JQL em jql: só épicos dos projetos ${projectKeys.join(", ")}, atribuídos ao usuário autenticado e fora da categoria de status Concluído. Não amplie o filtro.`
      : "Nenhum GAP tem épico vinculado para indicar o projeto Jira. Antes de consultar, pergunte ao usuário a chave do projeto e aplique: project = <chave> AND issuetype = Epic AND assignee = currentUser() AND statusCategory != Done.";
    const payload = {
      type: "komatsu_factory_wizard_submission",
      action: "list_assigned_epics",
      readOnly: true,
      projectKeys,
      jql,
      instruction: filter + " Consulte somente os épicos Jira atribuídos ao usuário autenticado (use currentUser() ou equivalente, sem buscar pelo nome). Retorne todas as correspondências como workflow.jiraEpics, incluindo issueType retornado pela API; retorne [] se não houver épicos. Itens sem tipo confirmado nunca devem ser tratados como épicos. Não crie, edite, atribua, comente ou altere issues. Reabra open_factory_wizard preservando modo, gapId, fase, arquivos selecionados e demais dados atuais. Esta consulta já foi feita neste processo: não a repita ao reabrir ou ao enviar a especificação."
    };
    await sendAgentMessage(`Lista de épicos solicitada pelo Factory Wizard:\n\n${JSON.stringify(payload, null, 2)}`, "documents");
  }

  function addSupportingFiles(files: File[]) {
    setSupportingFiles((current) => [...current, ...files]);
  }

  function addDroppedFiles(files: File[]) {
    if (!files.length) return;
    if (primaryFile) {
      addSupportingFiles(files);
    } else {
      setPrimaryFile(files[0]);
      addSupportingFiles(files.slice(1));
    }
  }

  function toggleEpicReplacement(replace: boolean) {
    setReplaceEpic(replace);
    if (replace) void loadAssignedEpics();
  }

  function validateDocumentStep(): boolean {
    const errors: Record<string, string> = {};
    if (workMode === "new" && !primaryFile) {
      errors.functionalSpec = "A especificação funcional é obrigatória para iniciar o GAP.";
    }
    if (workMode === "continue" && replaceDocuments && !primaryFile && !technicalFile && !supportingFiles.length) {
      errors.replacement = "Selecione os arquivos que deseja substituir ou desmarque a opção de troca.";
    }
    if (workMode === "continue" && replaceEpic && !selectedEpicKey) {
      errors.epic = "Selecione um épico validado ou desmarque a troca do vínculo.";
    }
    if ((workMode === "new" || replaceEpic) && selectedEpicKey) {
      const selected = jiraEpics.find((epic) => epic.key === selectedEpicKey);
      if (!selected || !isEpic(selected.issueType)) errors.epic = "Selecione um épico confirmado pela lista retornada pelo Jira.";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function continueFromDocuments() {
    if (analyzeLocked.current || !app) return;
    if (!validateDocumentStep()) return;
    setErrorMessage(null);
    if (workMode === "continue" && !replaceDocuments && !replaceEpic) {
      setScreen(nextLocalScreen());
      return;
    }

    analyzeLocked.current = true;
    setAnalyzeSent(true);
    setBusy(true);
    try {
      const staged = workMode === "new" || replaceDocuments
        ? await stageWizardFiles(app, workMode === "new" ? "intake" : "replacement", primaryFile, technicalFile, supportingFiles)
        : [];
      const chosenEpic = jiraEpics.find((epic) => epic.key === selectedEpicKey) ?? null;
      if (workMode === "continue" && replaceEpic && chosenEpic && selectedGap) {
        await saveWizardEpic(app, selectedGap.gapId, chosenEpic);
      }
      const payload = {
        type: workMode === "new" ? "komatsu_factory_wizard_intake" : "komatsu_factory_wizard_submission",
        mode: workMode,
        gapId: selectedGap?.gapId ?? null,
        primarySpecPath: staged.find((file) => file.role === "functional_spec")?.relativePath ?? selectedGap?.specPath ?? null,
        technicalSpecPath: staged.find((file) => file.role === "technical_spec")?.relativePath ?? null,
        supportingDocumentPaths: staged.filter((file) => file.role === "supporting").map((file) => file.relativePath),
        selectedEpicKey: selectedEpicKey || (replaceEpic ? null : selectedGap?.jiraEpic?.key ?? null),
        selectedEpic: chosenEpic ? {
          key: chosenEpic.key,
          id: chosenEpic.id ?? null,
          summary: chosenEpic.summary,
          issueType: chosenEpic.issueType ?? null,
          url: chosenEpic.url ?? null
        } : null,
        replaceDocuments,
        replaceEpic,
        action: workMode === "new" ? "start_intake" : "update_gap_context",
        instruction: "Siga AGENTS.md e as skills existentes. Para validar um épico escolhido, use o issueType já retornado em workflow.jiraEpics; não repita consultas Jira para um épico já validado. Não consulte o Jira ao selecionar ou enviar especificação. A única consulta permitida neste processo é a listagem de épicos atribuídos disparada uma vez pela interface após “Novo GAP” ou “Trocar épico relacionado”. Apresente problemas como validationMessages no workflow e não avance enquanto houver bloqueadores. Na análise, reporte somente definições rastreáveis à especificação; transforme lacunas e ambiguidades em perguntas sem inferir valores. O envio não aprova o plano nem autoriza gravação no Jira. Para GAP novo, depois que o kickoff criar a pasta e o gapId estiver confirmado, grave a referência local do épico escolhido usando save_factory_jira_reference (isso só altera jira-reference.json, não o Jira). " +
          (state?.intakeOnly
            ? "Após um Intake válido, registre os artefatos de análise e retorne à Control Tower com open_factory_control_tower e o gapId confirmado. Se o Intake falhar, atualize o Wizard com intakeOnly=true, os épicos já coletados e as mensagens de validação."
            : "Ao terminar, reabra open_factory_wizard preservando workflow.jiraEpics e os dados atuais da fase; não consulte novamente o Jira ao reabrir.")
      };
      await sendWizardMessage(app, `Dados enviados pelo Factory Wizard:\n\n${JSON.stringify(payload, null, 2)}`);
      pendingDestination.current = workMode === "new" ? "new-flow" : "auto";
      setWaitingForAgent(true);
    } catch (failure) {
      analyzeLocked.current = false;
      setAnalyzeSent(false);
      setErrorMessage(failure instanceof Error ? failure.message : "Falha ao enviar os dados.");
    } finally {
      setBusy(false);
    }
  }

  function nextLocalScreen(): Screen {
    const workflow = state?.workflow;
    if (workflow?.phase) return phaseToScreen(workflow.phase);
    if (workflow?.questions.length) return "analysis";
    if ((selectedGap?.currentStage ?? 0) > 1) return "execution";
    if (workflow?.planMarkdown || selectedGap?.planMarkdown) return "plan_review";
    return "analysis";
  }

  async function submitAnswers() {
    if (!state || !selectedGap) return;
    if (!answersDirty) return;
    const errors: Record<string, string> = {};
    for (const question of state.workflow.questions) {
      if (question.required && !(answers[question.id] ?? "").trim()) {
        errors[question.id] = "Esta resposta é obrigatória para continuar.";
      }
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;
    const payload = {
      type: "komatsu_factory_wizard_submission",
      gapId: selectedGap.gapId,
      action: "submit_analysis_answers",
      answers: answerChanges,
      changedAnswerIds: Object.keys(answerChanges),
      instruction: "Atualize somente as respostas listadas em answers nos artefatos do GAP pelo fluxo existente, preservando as demais respostas já registradas. Uma resposta vazia representa remoção explícita daquele valor. Continue a análise/plano sem complementar respostas por inferência. Quando o plano estiver pronto, reabra open_factory_wizard com phase=plan_review e planMarkdown."
    };
    await sendAgentMessage(`Respostas da análise enviadas pelo Factory Wizard:\n\n${JSON.stringify(payload, null, 2)}`, "answers-saved");
  }

  async function approvePlan() {
    if (!state || !selectedGap) return;
    if (serverBlockingMessages.length) {
      setErrorMessage("Resolva as pendências bloqueadoras antes de aprovar o plano.");
      return;
    }
    if (!approvalConfirmed) {
      setFieldErrors({ approval: "Confirme explicitamente a aprovação do plano para continuar." });
      return;
    }
    const payload = {
      type: "komatsu_factory_wizard_submission",
      gapId: selectedGap.gapId,
      action: "approve_development_plan",
      explicitApproval: true,
      planPath: state.workflow.planPath ?? "01_analise/DEVELOPMENT_PLAN.md",
      instruction: "O usuário aprovou explicitamente este plano pelo botão do wizard. Siga AGENTS.md: execute jira-story-sync antes da implementação e limite a sincronização ao escopo aprovado. Não altere status/responsáveis sem autorização."
    };
    await sendAgentMessage(`Aprovação explícita do plano registrada no Factory Wizard:\n\n${JSON.stringify(payload, null, 2)}`);
  }

  async function requestPlanChanges() {
    const request = planChangeRequest.trim();
    if (!request) {
      setFieldErrors({ planChangeRequest: "Descreva o ajuste solicitado ao plano." });
      return;
    }
    const payload = {
      type: "komatsu_factory_wizard_submission",
      gapId: selectedGap?.gapId ?? null,
      action: "request_plan_changes",
      requestedChanges: request,
      instruction: "Ajuste o DEVELOPMENT_PLAN.md somente conforme o pedido informado. Não trate esse pedido como aprovação. Reabra open_factory_wizard com phase=plan_review e o conteúdo atualizado do plano."
    };
    await sendAgentMessage(`Ajustes solicitados pelo usuário no plano:\n\n${JSON.stringify(payload, null, 2)}`);
  }

  function goBackToPreviousStep() {
    if (screen === "execution") {
      setScreen(state?.workflow.planMarkdown || selectedGap?.planMarkdown ? "plan_review" : "analysis");
      return;
    }
    setScreen("analysis");
  }

  async function submitAction(action: Action) {
    if (!selectedGap) return;
    if (action.requiresConfirmation && !confirmations[action.id]) {
      setFieldErrors({ [action.id]: `Confirme a ação “${action.label}” para continuar.` });
      return;
    }
    await sendAgentMessage(`Ação solicitada pelo Factory Wizard:\n\n${JSON.stringify({
      type: "komatsu_factory_wizard_submission",
      gapId: selectedGap.gapId,
      action: action.id,
      actionLabel: action.label,
      answers,
      instruction: "Processe conforme AGENTS.md, estado atual do GAP e skills existentes. Não assuma dados ausentes."
    }, null, 2)}`);
  }

  return {
    state, theme, screen, navigate: setScreen, connected: Boolean(app), error, errorMessage, fieldErrors, busy, waitingForAgent, analyzeSent,
    intakeSubmitted: Boolean(state?.intakeOnly && pendingDestination.current === "new-flow" && waitingForAgent),
    workMode, setWorkMode, selectedGapId, setSelectedGapId, selectedGap, startNewGap, enterSelectedGap, backToChoice,
    primaryFile, setPrimaryFile, technicalFile, setTechnicalFile, supportingFiles, addSupportingFiles, addDroppedFiles,
    replaceDocuments, setReplaceDocuments, replaceEpic, toggleEpicReplacement, selectedEpicKey, setSelectedEpicKey, jiraEpics,
    assignedEpicsLoaded: Array.isArray(state?.workflow.jiraEpics ?? state?.workflow.jiraCards),
    gapDocuments: selectedGap?.documents.filter((file) => file.includes("00_spec/")) ?? [], continueFromDocuments,
    answers, answersDirty, updateAnswer, submitAnswers, confirmations, setConfirmations, submitAction,
    planApproved, approvalConfirmed, setApprovalConfirmed, planChangeRequest, setPlanChangeRequest, approvePlan, requestPlanChanges,
    serverBlockingMessages, goBackToPreviousStep, stageExpansion, taskBusy, taskErrors, runTaskAction
  };
}

export type WizardView = ReturnType<typeof useFactoryWizard> & { state: WizardState };
