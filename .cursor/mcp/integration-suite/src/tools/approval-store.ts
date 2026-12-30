import { randomBytes } from 'node:crypto';

const TTL_MS = 10 * 60 * 1000;

interface PendingApproval {
    binding: string;
    expiresAt: number;
}

export interface ApprovalStore {
    issue: (binding: string) => string;
    consume: (token: string, binding: string) => boolean;
}

export function createApprovalStore(now: () => number = Date.now): ApprovalStore {
    const pending = new Map<string, PendingApproval>();
    return {
        issue: (binding) => {
            const token = randomBytes(16).toString('hex');
            pending.set(token, { binding, expiresAt: now() + TTL_MS });
            return token;
        },
        consume: (token, binding) => {
            const entry = pending.get(token);
            pending.delete(token);
            return Boolean(entry && entry.binding === binding && entry.expiresAt > now());
        }
    };
}
