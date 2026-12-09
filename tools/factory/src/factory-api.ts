import type { TaskAction } from "./shared-gap-ui";
import type { WizardHost } from "./wizard-host";

export async function callFactoryTool(host: WizardHost, name: string, args?: Record<string, unknown>, fallback = "Não foi possível concluir a ação.") {
  const result = await host.callServerTool({ name, arguments: args });
  if (result.isError) {
    const detail = result.content.find((item) => item.type === "text");
    throw new Error(detail?.type === "text" ? detail.text : fallback);
  }
  return result;
}

const taskTools: Record<TaskAction, string> = {
  develop: "request_factory_task_development",
  confirm: "confirm_factory_gap_task",
  adjust: "request_factory_task_adjustment"
};

export async function submitTaskAction(host: WizardHost, gapId: string, taskId: string, action: TaskAction, note?: string): Promise<void> {
  await callFactoryTool(host, taskTools[action], { gapId, taskId, ...(note ? { note } : {}) });
}
