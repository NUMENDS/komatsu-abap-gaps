import type { ToolResult } from '@/types/tool-output.js';

export function textResult(text: string, isError = false): ToolResult {
    return {
        content: [{ type: 'text', text }],
        ...(isError ? { isError: true } : {})
    };
}

export function formatToolError(error: unknown): string {
    if (error instanceof Error) {
        return error.message;
    }
    return String(error);
}

export async function runTool(work: () => Promise<string>): Promise<ToolResult> {
    try {
        return textResult(await work());
    } catch (error) {
        return textResult(formatToolError(error), true);
    }
}
