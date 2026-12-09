import type { ReactNode } from "react";
import type { WizardView } from "./use-factory-wizard";
import { BackButton, FieldError, GapContext, WizardNotice, WizardPanel } from "./WizardChrome";
import { isEpic } from "./wizard-model";

export function StartPanel({ model }: { model: WizardView }) {
  const resuming = model.workMode === "continue" && !model.state.intakeOnly;
  return <WizardPanel title={model.state.intakeOnly ? "Iniciar desenvolvimento" : "Como deseja começar?"}>
    <div className="fw-choices">
      <button type="button" className="fw-choice" onClick={model.startNewGap}>
        <strong>Novo GAP</strong><span>Enviar especificações e iniciar a análise</span>
      </button>
      {!model.state.intakeOnly && <button type="button" className="fw-choice" aria-pressed={resuming}
        onClick={() => model.setWorkMode("continue")}>
        <strong>Continuar GAP</strong><span>Retomar a etapa e as pendências existentes</span>
      </button>}
    </div>
    {resuming && (model.state.gaps.length > 0 ? <>
      <label className="fw-field">GAP existente
        <select value={model.selectedGapId} onChange={(event) => model.setSelectedGapId(event.target.value)}>
          <option value="">Selecione um GAP</option>
          {model.state.gaps.map((gap) => <option key={gap.gapId} value={gap.gapId}>{gap.gapId} · {gap.slug}</option>)}
        </select>
      </label>
      <div className="fw-actions">
        <button type="button" className="factory-button factory-primary" disabled={!model.selectedGap || model.busy}
          onClick={() => void model.enterSelectedGap()}>{model.busy ? "Carregando GAP…" : "Abrir GAP"}</button>
        <BackButton onClick={model.backToChoice} label="Voltar" />
      </div>
    </> : <WizardNotice kind="warning">Nenhum GAP com gap.json válido foi encontrado no workspace.</WizardNotice>)}
  </WizardPanel>;
}

function FilePicker({ children, accept, multiple, onSelect }: {
  children: ReactNode;
  accept: string;
  multiple?: boolean;
  onSelect: (files: File[]) => void;
}) {
  return <label className="factory-button fw-file-picker">
    {children}
    <input type="file" accept={accept} multiple={multiple} onChange={(event) => {
      const files = Array.from(event.currentTarget.files ?? []);
      if (files.length) onSelect(files);
      event.currentTarget.value = "";
    }} />
  </label>;
}

function DocumentInputs({ model }: { model: WizardView }) {
  return <>
    <div className="fw-dropzone" onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => { event.preventDefault(); model.addDroppedFiles(Array.from(event.dataTransfer.files)); }}>
      <strong>{model.workMode === "new" ? "Especificação funcional" : "Nova especificação funcional (opcional)"}</strong>
      <span className="fw-muted">Arraste o PDF ou DOCX ou selecione o arquivo.</span>
      <FilePicker accept=".pdf,.docx" onSelect={([file]) => model.setPrimaryFile(file ?? null)}>Selecionar EF</FilePicker>
      {model.primaryFile && <span className="fw-file-name">{model.primaryFile.name}</span>}
    </div>
    <div className="fw-actions">
      <FilePicker accept=".pdf,.docx" onSelect={([file]) => model.setTechnicalFile(file ?? null)}>Selecionar ET</FilePicker>
      <FilePicker accept=".pdf,.docx,.xlsx,.csv,.tsv,.md,.txt,.png,.jpg,.jpeg" multiple onSelect={model.addSupportingFiles}>Adicionar apoio</FilePicker>
    </div>
    {(model.technicalFile || model.supportingFiles.length > 0) && <ul className="fw-file-list">
      {model.technicalFile && <li>ET · {model.technicalFile.name}</li>}
      {model.supportingFiles.map((file, index) => <li key={`${file.name}-${index}`}>Apoio · {file.name}</li>)}
    </ul>}
    <FieldError message={model.fieldErrors.functionalSpec} />
    <FieldError message={model.fieldErrors.replacement} />
  </>;
}

function EpicPanel({ model }: { model: WizardView }) {
  const isNew = model.workMode === "new";
  const currentEpic = model.selectedGap?.jiraEpic?.key;
  const lookup = model.state.workflow.jiraLookup;
  return <WizardPanel title="Épico Jira" accessory={<span className="fw-badge">{isNew ? "Opcional" : "Referência atual"}</span>}>
    {!isNew && <>
      <label className="fw-check">
        <input type="checkbox" checked={model.replaceEpic} onChange={(event) => model.toggleEpicReplacement(event.target.checked)} />
        Trocar épico relacionado
      </label>
      {!model.replaceEpic && <p className="fw-muted">{currentEpic ? `Épico atual: ${currentEpic}` : "Nenhum épico registrado."}</p>}
    </>}
    {(isNew || model.replaceEpic) && <>
      {model.jiraEpics.length > 0 ? <label className="fw-field">Épicos atribuídos a você
        <select value={model.selectedEpicKey} onChange={(event) => model.setSelectedEpicKey(event.target.value)}>
          <option value="">{isNew ? "Não vincular agora" : "Selecione um épico"}</option>
          {model.jiraEpics.map((epic) => <option key={epic.key} value={epic.key}>{epic.key} · {epic.summary}</option>)}
        </select>
      </label> : <p className="fw-muted">{model.assignedEpicsLoaded
        ? isNew ? "Nenhum épico atribuído encontrado. Você pode continuar sem vínculo." : "Nenhum épico atribuído encontrado. Desmarque a troca para manter o vínculo atual."
        : "Aguardando a lista de épicos."}</p>}
      {lookup?.key && isEpic(lookup.issueType) && <p className="fw-muted">Épico indicado: {lookup.key} · {lookup.summary}</p>}
      <FieldError message={model.fieldErrors.epic} />
    </>}
    <p className="fw-muted">A consulta ao Jira é somente leitura.</p>
  </WizardPanel>;
}

export function DocumentsPanel({ model }: { model: WizardView }) {
  const isNew = model.workMode === "new";
  const documents = model.gapDocuments.length ? model.gapDocuments : model.selectedGap?.specPath ? [model.selectedGap.specPath] : [];
  const action = model.analyzeSent ? "Solicitação enviada" : isNew ? "Analisar especificação"
    : model.replaceDocuments || model.replaceEpic ? "Validar alterações e continuar" : "Continuar para análise";
  return <>
    <GapContext gap={model.selectedGap} stage={model.state.workflow.currentStage} />
    <WizardPanel title={isNew ? "Documentação do novo GAP" : "Documentação atual"}>
      {!isNew && <>
        {documents.length > 0
          ? <ul className="fw-file-list">{documents.map((file) => <li key={file}><code>{file}</code></li>)}</ul>
          : <p className="fw-muted">Nenhum documento registrado.</p>}
        <label className="fw-check">
          <input type="checkbox" checked={model.replaceDocuments} onChange={(event) => model.setReplaceDocuments(event.target.checked)} />
          Trocar documentação existente
        </label>
      </>}
      {(isNew || model.replaceDocuments) && <DocumentInputs model={model} />}
    </WizardPanel>
    <EpicPanel model={model} />
    <div className="fw-actions">
      <BackButton onClick={model.backToChoice} label="Voltar" />
      <button type="button" className="factory-button factory-primary" disabled={model.analyzeSent} aria-busy={model.analyzeSent}
        onClick={() => void model.continueFromDocuments()}>{action}</button>
    </div>
  </>;
}
