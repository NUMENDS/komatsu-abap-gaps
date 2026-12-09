import type { CallToolResult } from "@modelcontextprotocol/client";
import { callFactoryTool } from "../../src/factory-api";
import type { WizardHost } from "../../src/wizard-host";
import type { JiraEpic, StagedFile, WizardState } from "./wizard-model";

export function decodeWizardState(result: CallToolResult): WizardState | null {
  let value: unknown = result.structuredContent;
  if (!value) {
    const textBlock = result.content.find((item) => item.type === "text");
    if (!textBlock || textBlock.type !== "text") return null;
    try {
      value = JSON.parse(textBlock.text);
    } catch {
      return null;
    }
  }

  if (!value || typeof value !== "object") return null;
  const raw = value as Partial<WizardState>;
  if (!Array.isArray(raw.gaps) || !raw.workflow) return null;

  return {
    ...raw,
    mode: raw.mode === "continue" ? "continue" : "new",
    selectedGapId: raw.selectedGapId ?? null,
    workflow: {
      ...raw.workflow,
      dependencies: raw.workflow.dependencies ?? [],
      questions: raw.workflow.questions ?? [],
      availableActions: raw.workflow.availableActions ?? [],
      validationMessages: raw.workflow.validationMessages ?? [],
      findings: raw.workflow.findings ?? [],
      answers: raw.workflow.answers ?? Object.fromEntries(
        (raw.workflow.questions ?? [])
          .filter((question) => question.answer !== undefined)
          .map((question) => [question.id, question.answer!])
      )
    }
  } as WizardState;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Falha ao ler ${file.name}.`));
    reader.onload = () => {
      const result = String(reader.result);
      const comma = result.indexOf(",");
      if (comma < 0) {
        reject(new Error(`Não foi possível preparar ${file.name}.`));
        return;
      }
      resolve(result.slice(comma + 1));
    };
    reader.readAsDataURL(file);
  });
}


export async function loadWizardGap(host: WizardHost, gapId: string): Promise<WizardState> {
  const result = await callFactoryTool(host, "load_factory_gap_context", { gapId }, "Não foi possível carregar o GAP.");
  const state = decodeWizardState(result);
  if (!state) throw new Error("O servidor não retornou um estado válido do GAP.");
  return state;
}

export async function sendWizardMessage(host: WizardHost, message: string): Promise<void> {
  const result = await host.sendMessage({ role: "user", content: [{ type: "text", text: message }] });
  if (result.isError) throw new Error("O Cursor não aceitou a solicitação do wizard.");
}

export async function saveWizardEpic(host: WizardHost, gapId: string, epic: JiraEpic): Promise<void> {
  await callFactoryTool(host, "save_factory_jira_reference", {
    gapId, epicKey: epic.key, epicId: epic.id, summary: epic.summary, url: epic.url, issueType: epic.issueType ?? ""
  }, "Não foi possível salvar a referência local do épico.");
}

export async function stageWizardFiles(host: WizardHost, intent: "intake" | "replacement", primaryFile: File | null, technicalFile: File | null, supportingFiles: File[]): Promise<StagedFile[]> {
  const filesToStage: Array<{
    file: File;
    primary: boolean;
    role: "functional_spec" | "technical_spec" | "supporting";
  }> = [
    ...(primaryFile ? [{ file: primaryFile, primary: true, role: "functional_spec" as const }] : []),
    ...(technicalFile ? [{ file: technicalFile, primary: false, role: "technical_spec" as const }] : []),
    ...supportingFiles.map((file) => ({ file, primary: false, role: "supporting" as const }))
  ];
  if (intent === "intake" && !primaryFile) throw new Error("Selecione a especificação funcional para iniciar um GAP novo.");
  if (!filesToStage.length) throw new Error("Selecione ao menos um documento para substituir.");

  const files = await Promise.all(filesToStage.map(async ({ file, primary, role }) => {
    const extension = file.name.split(".").pop()?.toLowerCase();
    if (role !== "supporting" && extension !== "pdf" && extension !== "docx") {
      throw new Error(`${file.name}: a especificação funcional ou técnica deve ser PDF ou DOCX.`);
    }
    return {
      name: file.name,
      mimeType: file.type || "application/octet-stream",
      base64: await fileToBase64(file),
      primary,
      role
    };
  }));

  const result = await callFactoryTool(host, "stage_factory_documents", { intent, files }, "O servidor não conseguiu receber os documentos.");
  const receipt = result.structuredContent as { files?: StagedFile[] } | undefined;
  if (!receipt?.files?.length) throw new Error("O servidor não retornou os caminhos dos documentos.");
  return receipt.files;
}

