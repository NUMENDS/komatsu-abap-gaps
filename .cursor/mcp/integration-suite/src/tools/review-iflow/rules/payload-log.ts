import { location } from '@/tools/review-iflow/text.js';
import type { BundleFile, Finding, ReviewRule } from '@/tools/review-iflow/types.js';

const PAYLOAD_LOG = /messageLogFactory|addAttachmentAsString|addAttachment\s*\(/;

export const payloadLogRule: ReviewRule = {
    id: 'payload-log',
    check: (files) => files.flatMap(check)
};

const check = (file: BundleFile): Finding[] => {
    if (!file.path.endsWith('.groovy') && !file.path.endsWith('.gsh')) {
        return [];
    }
    const source = file.content.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    const index = source.search(PAYLOAD_LOG);
    if (index < 0) {
        return [];
    }
    return [
        {
            severity: 'bloqueante',
            rule: 'payload-log',
            location: location(file.path, source, index),
            message: 'Log de payload ativo (messageLogFactory ou attachment do body).',
            suggestion: 'Remova o attachment do body e restrinja o log a identificadores, sem o payload.'
        }
    ];
};
