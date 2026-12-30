import { bodyAsStringRule } from '@/tools/review-iflow/rules/body-as-string.js';
import { duplicateScriptRule } from '@/tools/review-iflow/rules/duplicate-script.js';
import { exceptionSubprocessRule } from '@/tools/review-iflow/rules/exception-subprocess.js';
import { externalTimeoutRule } from '@/tools/review-iflow/rules/external-timeout.js';
import { externalizedConfigRule } from '@/tools/review-iflow/rules/externalized-config.js';
import { layoutRule } from '@/tools/review-iflow/rules/layout.js';
import { payloadLogRule } from '@/tools/review-iflow/rules/payload-log.js';
import { trivialGroovyRule } from '@/tools/review-iflow/rules/trivial-groovy.js';
import type { BundleFile, ReviewReport, ReviewRule, Severity } from '@/tools/review-iflow/types.js';

export const reviewRules: ReviewRule[] = [
    exceptionSubprocessRule,
    externalTimeoutRule,
    trivialGroovyRule,
    externalizedConfigRule,
    payloadLogRule,
    bodyAsStringRule,
    duplicateScriptRule,
    layoutRule
];

const PENALTY: Record<Severity, number> = { bloqueante: 2, alerta: 1, sugestão: 0.5 };

export function reviewBundle(files: BundleFile[]): ReviewReport {
    const findings = reviewRules.flatMap((rule) => rule.check(files));
    const summary: Record<Severity, number> = { bloqueante: 0, alerta: 0, sugestão: 0 };
    let score = 10;
    for (const finding of findings) {
        summary[finding.severity] += 1;
        score -= PENALTY[finding.severity];
    }
    return { findings, summary, score: Math.max(0, Math.round(score * 10) / 10) };
}
