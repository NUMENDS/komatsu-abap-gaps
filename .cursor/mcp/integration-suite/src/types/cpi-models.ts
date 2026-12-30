export type ArtifactKind = 'iflow' | 'mapping';

export interface ArtifactFile {
    filepath: string;
    content: string;
    appendMode: boolean;
}

export interface MessageFilter {
    logStart?: string;
    logEnd?: string;
    integrationFlowId?: string;
    status?: string[];
    sender?: string;
    receiver?: string;
    msgGuid?: string;
}

export interface ServiceEndpointRecord {
    Id?: string;
    id?: string;
    Name?: string;
    Protocol?: string;
    protocol?: string;
    URL?: string;
}

export const ERROR_MESSAGE_STATUSES = ['RETRY', 'FAILED', 'ABANDONED', 'ESCALATED', 'DISCARDED'] as const;

export const MESSAGE_STATUSES = ['INFO', 'RETRY', 'FAILED', 'ABANDONED', 'COMPLETED', 'PROCESSING', 'ESCALATED', 'DISCARDED'] as const;
