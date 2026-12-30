import { isProduction } from '@/config/tenant-config.js';
import type { ApprovalMode, AuditResult } from '@/tools/audit-log.js';
import { tenantHost } from '@/tools/audit-log.js';
import type { ChangeSummary } from '@/tools/change-summary.js';
import { assertMutationAllowed, assertProductionConfirmed } from '@/tools/production-guard.js';
import { redactText } from '@/tools/redact-secrets.js';
import type { ToolContext } from '@/tools/tool-context.js';
import { ApprovalError } from '@/types/errors.js';

const SUMMARY_LIMIT = 6000;
const OVERVIEW_LIMIT = 1500;
const TOKEN_TTL_SECONDS = 600;

export interface MutationRequest {
    tool: string;
    artifact: string;
    args: Record<string, unknown>;
    allowProduction?: boolean;
    context: ToolContext;
    summarize: () => Promise<string | ChangeSummary>;
    execute: () => Promise<string>;
}

export async function proposeOrExecute(request: MutationRequest): Promise<string> {
    try {
        assertMutationAllowed(request.context.config(), request.allowProduction);
    } catch (error) {
        await record(request, 'refused', { reason: messageOf(error) });
        throw error;
    }
    if (request.context.config().approvalRequired === false && !isProduction(request.context.config())) {
        return finish(request, undefined, 'disabled');
    }
    if (request.context.approval?.supportsElicitation()) {
        return approveByElicitation(request);
    }
    return approveByToken(request);
}

export async function guardProductionCall(context: ToolContext, tool: string, artifact: string, allowProduction: boolean | undefined): Promise<void> {
    try {
        assertProductionConfirmed(context.config(), allowProduction);
    } catch (error) {
        await context.audit.append({
            ts: new Date().toISOString(),
            tool,
            tenant: tenantHost(context.config()),
            artifact,
            result: 'refused',
            reason: messageOf(error)
        });
        throw error;
    }
}

const approveByElicitation = async (request: MutationRequest): Promise<string> => {
    const summary = await safeSummary(request);
    const outcome = await ask(request, summary.overview);
    if (outcome === 'token') {
        return approveByToken(request);
    }
    if (outcome.action !== 'accept' || !outcome.approvedBy?.trim()) {
        await record(request, 'refused', { reason: 'Approval was not granted.', approval_mode: 'elicitation' });
        throw new ApprovalError('Approval was not granted.');
    }
    return finish(request, outcome.approvedBy.trim(), 'elicitation');
};

const ask = async (request: MutationRequest, body: string): Promise<'token' | { action: string; approvedBy?: string }> => {
    try {
        const message = `${locationLine(request)}\n\n${body}`;
        return await request.context.approval!.elicit(clip(message, SUMMARY_LIMIT));
    } catch (error) {
        if (isUnsupported(error)) {
            return 'token';
        }
        await record(request, 'refused', { reason: messageOf(error), approval_mode: 'elicitation' });
        throw new ApprovalError('Elicitation failed. The change was not executed.');
    }
};

const approveByToken = async (request: MutationRequest): Promise<string> => {
    const token = stringArg(request.args, 'approval_token');
    const approvedBy = stringArg(request.args, 'approved_by');
    if (!token) {
        return propose(request);
    }
    if (!approvedBy) {
        await record(request, 'refused', { reason: 'approved_by is required with approval_token.', approval_mode: 'token' });
        throw new ApprovalError('approved_by is required with approval_token.');
    }
    if (!request.context.approvals.consume(token, bindingOf(request))) {
        await record(request, 'refused', { reason: 'approval_token is invalid, expired or already used.', approval_mode: 'token', approved_by: approvedBy });
        throw new ApprovalError('approval_token is invalid, expired or already used.');
    }
    return finish(request, approvedBy, 'token');
};

const propose = async (request: MutationRequest): Promise<string> => {
    const summary = await safeSummary(request);
    const approvalToken = request.context.approvals.issue(bindingOf(request));
    await record(request, 'proposed', { approval_mode: 'token' });
    return JSON.stringify({
        approval_mode: 'token',
        approval_token: approvalToken,
        expires_in_seconds: TOKEN_TTL_SECONDS,
        summary: `${locationLine(request)}\n\n${summary.full}`,
        overview: `${locationLine(request)}\n\n${summary.overview}`
    });
};

const finish = async (request: MutationRequest, approvedBy: string | undefined, approvalMode: ApprovalMode): Promise<string> => {
    let output: string;
    try {
        output = await request.execute();
    } catch (error) {
        await record(request, 'failed', { approved_by: approvedBy, approval_mode: approvalMode, reason: redactText(messageOf(error)) });
        throw error;
    }
    await record(request, 'executed', { approved_by: approvedBy, approval_mode: approvalMode });
    return output;
};

const locationLine = (request: MutationRequest): string => {
    const config = request.context.config();
    const host = tenantHost(config);
    if (config.environment === 'production') {
        return `⚠ PRODUÇÃO — ${host}`;
    }
    return `${host} — ${config.environment}`;
};

const safeSummary = async (request: MutationRequest): Promise<ChangeSummary> => {
    const summary = await request.summarize();
    if (typeof summary === 'string') {
        const redacted = redactText(summary);
        return { full: clip(redacted, SUMMARY_LIMIT), overview: clip(redacted, OVERVIEW_LIMIT) };
    }
    return { full: clip(summary.full, SUMMARY_LIMIT), overview: clip(summary.overview, OVERVIEW_LIMIT) };
};

const clip = (text: string, limit: number): string => (text.length > limit ? `${text.slice(0, limit)}\n…` : text);

const record = async (request: MutationRequest, result: AuditResult, extra: Partial<Pick<AuditExtra, 'reason' | 'approved_by' | 'approval_mode'>>): Promise<void> => {
    await request.context.audit.append({
        ts: new Date().toISOString(),
        tool: request.tool,
        tenant: tenantHost(request.context.config()),
        artifact: request.artifact,
        result,
        ...extra
    });
};

interface AuditExtra {
    reason?: string;
    approved_by?: string;
    approval_mode?: ApprovalMode;
}

const bindingOf = (request: MutationRequest): string => `${request.tool}|${tenantHost(request.context.config())}|${stable(request.args)}`;

const stable = (value: unknown): string => {
    if (Array.isArray(value)) {
        return `[${value.map((item) => stable(item)).join(',')}]`;
    }
    if (value && typeof value === 'object') {
        const entries = Object.entries(value as Record<string, unknown>)
            .filter(([key]) => key !== 'approval_token' && key !== 'approved_by')
            .sort(([left], [right]) => left.localeCompare(right));
        return `{${entries.map(([key, item]) => `${JSON.stringify(key)}:${stable(item)}`).join(',')}}`;
    }
    return JSON.stringify(value) ?? 'null';
};

const stringArg = (args: Record<string, unknown>, key: string): string | undefined => {
    const value = args[key];
    return typeof value === 'string' && value.trim() ? value.trim() : undefined;
};

const messageOf = (error: unknown): string => (error instanceof Error ? error.message : String(error));

const isUnsupported = (error: unknown): boolean => /does not support (form )?elicitation/i.test(messageOf(error));
