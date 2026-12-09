import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { FactoryShell } from "../../src/FactoryShell";
import { DocumentsPanel, StartPanel } from "./IntakePanels";
import { AnalysisPanel, ExecutionPanel, PlanPanel } from "./ReviewPanels";
import { useFactoryWizard } from "./use-factory-wizard";
import { WizardNavigation, WizardNotice, WizardValidation } from "./WizardChrome";
import { WizardMark } from "./WizardMark";
import "./factory-wizard.css";

const screens = {
  start: StartPanel,
  documents: DocumentsPanel,
  analysis: AnalysisPanel,
  plan_review: PlanPanel,
  execution: ExecutionPanel
};

function FactoryWizard() {
  const flow = useFactoryWizard();
  const view = flow.state ? { ...flow, state: flow.state } : null;
  const intakeOnly = view?.state.intakeOnly;
  const towerUrl = intakeOnly ? view.state.controlTowerUrl : undefined;
  const Screen = screens[flow.screen];

  return <FactoryShell
    className="factory-wizard"
    title="Factory Wizard"
    mark={<WizardMark />}
    subtitle={intakeOnly ? "Envie a documentação para iniciar um novo GAP." : "Inicie um GAP ou retome um desenvolvimento."}
    actions={towerUrl && <a className="factory-button factory-header-link" href={towerUrl}>← Voltar à Control Tower</a>}
  >
    {flow.error && <WizardNotice kind="warning">{flow.error.message}</WizardNotice>}
    {!view ? (!flow.error && <WizardNotice>
      {flow.connected ? "Aguardando a abertura do Factory Wizard…" : "Conectando ao Factory Wizard…"}
    </WizardNotice>) : <>
      {view.screen !== "start" && !intakeOnly && <WizardNavigation
        screen={view.screen} workflow={view.state.workflow} gap={view.selectedGap} navigate={view.navigate} />}
      {view.errorMessage && <WizardNotice kind="error">{view.errorMessage}</WizardNotice>}
      {view.waitingForAgent && <WizardNotice>{view.intakeSubmitted
        ? "Documentação enviada. O novo GAP aparecerá na Control Tower depois do Intake."
        : "Solicitação enviada. Aguardando o agente atualizar esta etapa…"}</WizardNotice>}
      <WizardValidation messages={view.state.workflow.validationMessages} />
      <Screen model={view} />
    </>}
  </FactoryShell>;
}

createRoot(document.getElementById("root")!).render(<StrictMode><FactoryWizard /></StrictMode>);
