import { odataString } from '@/tools/odata.js';
import type { MessageFilter } from '@/types/cpi-models.js';
import { CpiError } from '@/types/errors.js';

const assertDateTime = (value: string): string => {
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value) || value.includes("'")) {
        throw new CpiError(`Invalid datetime filter "${value}". Use 2017-04-13T15:51:04.`);
    }
    return value;
};

export function buildMessageFilter(filter: MessageFilter): string | undefined {
    const clauses: string[] = [];
    if (filter.logEnd) {
        clauses.push(`LogEnd le datetime'${assertDateTime(filter.logEnd)}'`);
    }
    if (filter.logStart) {
        clauses.push(`LogStart ge datetime'${assertDateTime(filter.logStart)}'`);
    }
    if (filter.integrationFlowId) {
        clauses.push(`IntegrationArtifact/Id eq ${odataString(filter.integrationFlowId)}`);
    }
    if (filter.status && filter.status.length > 0) {
        const statuses = filter.status.map((status) => `Status eq ${odataString(status)}`);
        clauses.push(`(${statuses.join(' or ')})`);
    }
    if (filter.sender) {
        clauses.push(`Sender eq ${odataString(filter.sender)}`);
    }
    if (filter.receiver) {
        clauses.push(`Receiver eq ${odataString(filter.receiver)}`);
    }
    if (filter.msgGuid) {
        clauses.push(`MessageGuid eq ${odataString(filter.msgGuid)}`);
    }
    if (clauses.length === 0) {
        return undefined;
    }
    return clauses.join(' and ');
}

export function bumpPatch(version: string): string {
    const match = /^(\d+)\.(\d+)\.(\d+)/.exec(version.trim());
    if (!match) {
        throw new CpiError(`Cannot increase semantic version from "${version}".`);
    }
    return `${match[1]}.${match[2]}.${Number(match[3]) + 1}`;
}
