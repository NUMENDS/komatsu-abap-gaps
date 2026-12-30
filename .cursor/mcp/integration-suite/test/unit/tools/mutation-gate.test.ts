import { beforeEach, describe, expect, it } from 'vitest';

import type { ApprovalSession } from '@/tools/approval-session.js';
import { createApprovalStore } from '@/tools/approval-store.js';
import type { AuditEvent } from '@/tools/audit-log.js';
import { proposeOrExecute } from '@/tools/mutation-gate.js';
import { sendHttpMessage } from '@/tools/send-http-message/send-http-message.js';
import type { ToolContext } from '@/tools/tool-context.js';

const SECRET = 's3cret-value-do-not-leak';

let events: AuditEvent[] = [];
let executed = 0;

const session = (elicit: ApprovalSession['elicit'], supports = true): ApprovalSession => ({
    supportsElicitation: () => supports,
    elicit
});

const context = (environment: 'development' | 'production', writeEnabled: boolean, approval?: ApprovalSession, approvalRequired = true): ToolContext =>
    ({
        config: () => ({
            environment,
            writeEnabled,
            approvalRequired,
            auditLogPath: '/tmp/cpi-audit.jsonl',
            baseUrl: 'https://tenant.example',
            runtimeBaseUrl: 'https://runtime.example'
        }),
        audit: {
            append: async (event: AuditEvent) => {
                events.push(event);
            },
            read: async () => events
        },
        approvals: createApprovalStore(),
        approval,
        runtime: () => ({
            send: async () => ({ status: 202, response: 'accepted' })
        })
    }) as unknown as ToolContext;

describe('mutation gate', () => {
    beforeEach(() => {
        events = [];
        executed = 0;
    });

    it('refuses writes while CPI_WRITE_ENABLED is off and records the refusal', async () => {
        const result = await proposeOrExecute({
            tool: 'create_package',
            artifact: 'P',
            args: { id: 'P' },
            allowProduction: true,
            context: context('production', false),
            summarize: async () => 'criar',
            execute: async () => {
                executed += 1;
                return 'done';
            }
        }).catch((error: unknown) => error);
        expect(result).toBeInstanceOf(Error);
        expect(executed).toBe(0);
        expect(events[0].result).toBe('refused');
        expect(events[0].reason).toContain('CPI_WRITE_ENABLED');
    });

    it('asks the user through elicitation and executes only after accept', async () => {
        let seen = '';
        const ctx = context(
            'development',
            true,
            session(async (summary) => {
                seen = summary;
                return { action: 'accept', approvedBy: 'Ana' };
            })
        );
        const text = await proposeOrExecute({
            tool: 'create_package',
            artifact: 'P',
            args: { id: 'P', approval_token: 'ignored', approved_by: 'agent' },
            context: ctx,
            summarize: async () => `password = "${SECRET}"`,
            execute: async () => {
                executed += 1;
                return 'done';
            }
        });
        expect(text).toBe('done');
        expect(executed).toBe(1);
        expect(seen).not.toContain(SECRET);
        expect(seen).toContain('***');
        expect(events[0]).toMatchObject({ result: 'executed', approval_mode: 'elicitation', approved_by: 'Ana' });
    });

    it('does not execute when elicitation is declined', async () => {
        const ctx = context(
            'development',
            true,
            session(async () => ({ action: 'decline' }))
        );
        await expect(
            proposeOrExecute({
                tool: 'create_package',
                artifact: 'P',
                args: { id: 'P' },
                context: ctx,
                summarize: async () => 'criar',
                execute: async () => {
                    executed += 1;
                    return 'done';
                }
            })
        ).rejects.toThrow(/not granted/);
        expect(executed).toBe(0);
        expect(events[0].approval_mode).toBe('elicitation');
    });

    it('falls back to a single-use token when the client cannot elicit', async () => {
        const ctx = context(
            'development',
            true,
            session(async () => {
                throw new Error('Client does not support form elicitation.');
            })
        );
        const request = {
            tool: 'create_package',
            artifact: 'P',
            args: { id: 'P' },
            context: ctx,
            summarize: async () => 'criar pacote',
            execute: async () => {
                executed += 1;
                return 'done';
            }
        };
        const proposed = JSON.parse(await proposeOrExecute(request)) as { approval_token: string; approval_mode: string };
        expect(proposed.approval_mode).toBe('token');
        expect(executed).toBe(0);
        const applied = await proposeOrExecute({ ...request, args: { id: 'P', approval_token: proposed.approval_token, approved_by: 'Ana' } });
        expect(applied).toBe('done');
        await expect(proposeOrExecute({ ...request, args: { id: 'P', approval_token: proposed.approval_token, approved_by: 'Ana' } })).rejects.toThrow(/already used/);
        expect(events.some((event) => event.approval_mode === 'token' && event.result === 'executed')).toBe(true);
    });

    it('blocks runtime calls on production without allowProduction', async () => {
        const ctx = context('production', false);
        const blocked = await sendHttpMessage({ path: '/http/a', method: 'POST', contentType: 'application/json' }, ctx);
        expect(blocked.isError).toBe(true);
        expect(events[0]).toMatchObject({ tool: 'send_http_message', result: 'refused' });
        const allowed = await sendHttpMessage({ path: '/http/a', method: 'POST', contentType: 'application/json', allowProduction: true }, ctx);
        expect(allowed.content[0].text).toContain('accepted');
    });

    it('records a failed approved execution and rethrows', async () => {
        const ctx = context(
            'development',
            true,
            session(async () => ({ action: 'accept', approvedBy: 'Ana' }))
        );
        await expect(
            proposeOrExecute({
                tool: 'update_iflow',
                artifact: 'flow',
                args: { id: 'flow' },
                context: ctx,
                summarize: async () => 'atualizar',
                execute: async () => {
                    throw new Error(`deploy failed with password = "${SECRET}"`);
                }
            })
        ).rejects.toThrow(/deploy failed/);
        expect(events[0]).toMatchObject({ result: 'failed', approved_by: 'Ana', approval_mode: 'elicitation' });
        expect(events[0].reason).not.toContain(SECRET);
        expect(events[0].reason).toContain('***');
        expect(events.some((event) => event.result === 'executed')).toBe(false);
    });

    it('starts the elicitation with the tenant host and the environment', async () => {
        let seen = '';
        const ctx = context(
            'development',
            true,
            session(async (summary) => {
                seen = summary;
                return { action: 'accept', approvedBy: 'Ana' };
            })
        );
        await proposeOrExecute({
            tool: 'create_package',
            artifact: 'P',
            args: { id: 'P' },
            context: ctx,
            summarize: async () => 'criar',
            execute: async () => 'done'
        });
        expect(seen.split('\n')[0]).toBe('tenant.example — development');
    });

    it('warns about production on the first line of the elicitation', async () => {
        let seen = '';
        const ctx = context(
            'production',
            true,
            session(async (summary) => {
                seen = summary;
                return { action: 'accept', approvedBy: 'Ana' };
            })
        );
        await proposeOrExecute({
            tool: 'create_package',
            artifact: 'P',
            args: { id: 'P' },
            allowProduction: true,
            context: ctx,
            summarize: async () => 'criar',
            execute: async () => 'done'
        });
        expect(seen.split('\n')[0]).toBe('⚠ PRODUÇÃO — tenant.example');
    });

    it('puts the location first in the token proposal as well', async () => {
        const dev = context(
            'development',
            true,
            session(async () => {
                throw new Error('Client does not support form elicitation.');
            })
        );
        const proposed = JSON.parse(
            await proposeOrExecute({ tool: 'create_package', artifact: 'P', args: { id: 'P' }, context: dev, summarize: async () => 'criar', execute: async () => 'done' })
        ) as { summary: string };
        expect(proposed.summary.split('\n')[0]).toBe('tenant.example — development');

        const prod = context(
            'production',
            true,
            session(async () => {
                throw new Error('Client does not support form elicitation.');
            })
        );
        const prodProposal = JSON.parse(
            await proposeOrExecute({
                tool: 'create_package',
                artifact: 'P',
                args: { id: 'P' },
                allowProduction: true,
                context: prod,
                summarize: async () => 'criar',
                execute: async () => 'done'
            })
        ) as { summary: string };
        expect(prodProposal.summary.split('\n')[0]).toBe('⚠ PRODUÇÃO — tenant.example');
    });

    it('executes without approval when CPI_APPROVAL_REQUIRED is off outside production', async () => {
        let elicited = false;
        const ctx = context(
            'development',
            true,
            session(async () => {
                elicited = true;
                return { action: 'accept', approvedBy: 'Ana' };
            }),
            false
        );
        const text = await proposeOrExecute({
            tool: 'create_package',
            artifact: 'P',
            args: { id: 'P' },
            context: ctx,
            summarize: async () => 'criar',
            execute: async () => {
                executed += 1;
                return 'done';
            }
        });
        expect(text).toBe('done');
        expect(executed).toBe(1);
        expect(elicited).toBe(false);
        expect(events[0]).toMatchObject({ result: 'executed', approval_mode: 'disabled' });
        expect(events[0].approved_by).toBeUndefined();
    });

    it('still requires approval in production even with the flag off', async () => {
        let elicited = false;
        const ctx = context(
            'production',
            true,
            session(async () => {
                elicited = true;
                return { action: 'accept', approvedBy: 'Ana' };
            }),
            false
        );
        await proposeOrExecute({
            tool: 'create_package',
            artifact: 'P',
            args: { id: 'P' },
            allowProduction: true,
            context: ctx,
            summarize: async () => 'criar',
            execute: async () => 'done'
        });
        expect(elicited).toBe(true);
        expect(events[0]).toMatchObject({ result: 'executed', approval_mode: 'elicitation', approved_by: 'Ana' });
    });

    it('keeps the diff out of the elicitation text and shows the per-file count', async () => {
        let seen = '';
        const ctx = context(
            'development',
            true,
            session(async (summary) => {
                seen = summary;
                return { action: 'accept', approvedBy: 'Ana' };
            })
        );
        await proposeOrExecute({
            tool: 'update_iflow',
            artifact: 'flow',
            args: { id: 'flow' },
            context: ctx,
            summarize: async () => ({ full: 'Atualizar flow.\nsrc/main/resources/a.groovy\n- old\n+ new', overview: 'Atualizar flow.\nsrc/main/resources/a.groovy: +1 −1 linhas' }),
            execute: async () => 'done'
        });
        expect(seen).toContain('src/main/resources/a.groovy: +1 −1 linhas');
        expect(seen).not.toMatch(/^[+-] /m);
        expect(seen.split('\n')[0]).toBe('tenant.example — development');
    });
});
