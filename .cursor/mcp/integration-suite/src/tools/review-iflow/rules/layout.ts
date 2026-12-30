import { inspectLayout } from '@/tools/iflow-layout/layout-iflow.js';
import { location } from '@/tools/review-iflow/text.js';
import type { BundleFile, Finding, ReviewRule } from '@/tools/review-iflow/types.js';

const SUGGESTION = 'Rode format_iflow_layout para reorganizar o diagrama.';

export const layoutRule: ReviewRule = {
    id: 'layout',
    check: (files) => files.filter((file) => file.path.endsWith('.iflw')).flatMap((file) => findings(file))
};

const findings = (file: BundleFile): Finding[] =>
    inspectLayout(file.content).map((issue) => ({
        severity: 'sugestão',
        rule: 'layout',
        location: location(file.path, file.content, Math.max(0, issue.index)),
        message: issue.message,
        suggestion: SUGGESTION
    }));
