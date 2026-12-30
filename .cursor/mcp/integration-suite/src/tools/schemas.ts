import { z } from 'zod';

import { type ArtifactFile, MESSAGE_STATUSES, type MessageFilter } from '@/types/cpi-models.js';

export const allowProductionField = z.boolean().optional().describe('Set true to allow this call when CPI_ENV=production.');

export const approvalTokenField = z.string().optional().describe('Single-use token returned when the client cannot elicit approval. Ignored when elicitation is available.');

export const approvedByField = z.string().optional().describe('Name of the approver. Required with approval_token. Ignored when elicitation is available.');

export const artifactFilesField = z
    .array(
        z.object({
            filepath: z.string().describe('Path inside the artifact. Example: src/main/resources/scenarioflows/integrationflow/my.iflw'),
            content: z.string().describe('File content. Send the full file unless appendMode is true.'),
            appendMode: z.boolean().default(false).describe('True appends content. False replaces the file.')
        })
    )
    .describe('Files to create or update inside the artifact.');

export const messageFilterField = z
    .object({
        LogStart: z.string().optional().describe('Selection start, format 2017-04-13T15:51:04'),
        LogEnd: z.string().optional().describe('Selection end, format 2017-04-13T15:51:04'),
        integrationFlowId: z.string().optional().describe('Restrict to one iFlow id'),
        status: z.array(z.enum(MESSAGE_STATUSES)).optional().describe('Message statuses'),
        sender: z.string().optional().describe('Sender'),
        receiver: z.string().optional().describe('Receiver'),
        msgGUID: z.string().optional().describe('Message GUID')
    })
    .describe('Message monitoring filters');

export const httpRequestSchema = z
    .object({
        path: z.string().describe('Runtime path only, for example /http/myendpoint'),
        method: z.enum(['GET', 'POST', 'PUT', 'DELETE']).default('POST').describe('HTTP method'),
        body: z.string().optional().describe('Request body'),
        headers: z
            .array(z.object({ key: z.string().describe('Header name'), value: z.string().describe('Header value') }))
            .optional()
            .describe('Extra headers'),
        contentType: z.string().default('application/json').describe('Content-Type header'),
        allowProduction: allowProductionField
    })
    .strict();

type ArtifactFileInput = z.infer<typeof artifactFilesField>[number];
type MessageFilterInput = z.infer<typeof messageFilterField>;

export function toArtifactFiles(files: ArtifactFileInput[]): ArtifactFile[] {
    return files.map((file) => ({
        filepath: file.filepath,
        content: file.content,
        appendMode: file.appendMode
    }));
}

export function toMessageFilter(filter: MessageFilterInput): MessageFilter {
    return {
        logStart: filter.LogStart,
        logEnd: filter.LogEnd,
        integrationFlowId: filter.integrationFlowId,
        status: filter.status,
        sender: filter.sender,
        receiver: filter.receiver,
        msgGuid: filter.msgGUID
    };
}
