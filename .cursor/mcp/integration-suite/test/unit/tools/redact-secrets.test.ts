import { describe, expect, it } from 'vitest';

import { getIflowConfigurations } from '@/tools/get-iflow-configurations/get-iflow-configurations.js';
import { redactSecrets, redactText } from '@/tools/redact-secrets.js';
import type { ToolContext } from '@/tools/tool-context.js';

const SECRET = 's3cret-value-do-not-leak';

describe('redactSecrets', () => {
    it('masks sensitive parameter values and keeps structural names', () => {
        const redacted = redactSecrets([
            { ParameterKey: 'User', ParameterValue: 'alice' },
            { ParameterKey: 'Password', ParameterValue: SECRET },
            { token: SECRET, key: 'token' }
        ]);
        const text = JSON.stringify(redacted);
        expect(text).not.toContain(SECRET);
        expect(text).toContain('alice');
        expect(text).toContain('Password');
        expect(text).toContain('"key":"token"');
        expect(redactText(`password = "${SECRET}"`)).toBe('password = "***"');
    });

    it('masks only the value of the same property and skips configuration keys', () => {
        const exported = `<key>accessControlAllowCredentials</key><value>false</value>
            <key>Password</key><value>${SECRET}</value>
            <key>accessControlAllowOrigins</key><value>*</value>`;
        const masked = redactText(exported);
        expect(masked).not.toContain(SECRET);
        expect(masked).toContain('<key>Password</key><value>***</value>');
        expect(masked).toContain('<key>accessControlAllowCredentials</key><value>false</value>');
        expect(masked).toContain('<key>accessControlAllowOrigins</key><value>*</value>');
        expect(redactText('<key>token</key><value>true</value>')).toBe('<key>token</key><value>true</value>');
    });

    it('masks configuration output from the tool', async () => {
        const context = {
            client: () => ({
                getIflowConfigurations: async () => [{ ParameterKey: 'Password', ParameterValue: SECRET }]
            })
        } as unknown as ToolContext;
        const result = await getIflowConfigurations({ iflowId: 'F' }, context);
        expect(result.content[0].text).not.toContain(SECRET);
        expect(result.content[0].text).toContain('***');
    });
});
