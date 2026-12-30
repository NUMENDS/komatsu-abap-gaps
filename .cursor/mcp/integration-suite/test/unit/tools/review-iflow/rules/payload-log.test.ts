import { describe, expect, it } from 'vitest';

import { payloadLogRule } from '@/tools/review-iflow/rules/payload-log.js';

describe('payload log rule', () => {
    it('flags message log attachments and ignores comments', () => {
        const active = payloadLogRule.check([
            { path: 'enrich.groovy', content: 'def messageLog = messageLogFactory.getMessageLog(message)\nmessageLog.addAttachmentAsString("payload", body, "text/plain")' }
        ]);
        expect(active[0].severity).toBe('bloqueante');
        expect(payloadLogRule.check([{ path: 'enrich.groovy', content: '// messageLogFactory.getMessageLog(message)' }])).toEqual([]);
    });
});
