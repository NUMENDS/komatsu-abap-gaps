import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { createBundleWorkspace } from '@/tools/bundle-workspace.js';
import { layoutIflow } from '@/tools/iflow-layout/layout-iflow.js';
import { reviewBundle } from '@/tools/review-iflow/rules/index.js';

const bundle = join(dirname(fileURLToPath(import.meta.url)), '../../../../../demo/northwind-swapi/bundle');

describe('layout rule', () => {
    it('flags the demo bundle and is quiet after layout', async () => {
        const files = await createBundleWorkspace().readBundle(bundle);
        const before = reviewBundle(files);
        const layoutFindings = before.findings.filter((finding) => finding.rule === 'layout');
        expect(layoutFindings.length).toBeGreaterThan(0);
        expect(layoutFindings.every((finding) => finding.severity === 'sugestão')).toBe(true);
        expect(layoutFindings).toHaveLength(2);
        const laid = files.map((file) => (file.path.endsWith('.iflw') ? { ...file, content: layoutIflow(file.content).xml } : file));
        expect(reviewBundle(laid).findings.filter((finding) => finding.rule === 'layout')).toEqual([]);
        expect(before.findings).toHaveLength(20);
    });
});
