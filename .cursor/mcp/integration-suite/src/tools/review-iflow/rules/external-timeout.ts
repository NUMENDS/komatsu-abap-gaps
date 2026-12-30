import { groovyFiles, iflwFiles, location } from '@/tools/review-iflow/text.js';
import type { BundleFile, Finding, ReviewRule } from '@/tools/review-iflow/types.js';

const TIMEOUT_KEY = /<key>\s*(?:httpRequestTimeout|requestTimeout|timeout)\s*<\/key>\s*<value>\s*([0-9]+)/i;
const HTTP_CALL = /HttpURLConnection|new\s+URL\s*\(/;
const GROOVY_TIMEOUT = /setConnectTimeout\s*\(|setReadTimeout\s*\(/;

export const externalTimeoutRule: ReviewRule = {
    id: 'external-timeout',
    check: (files) => [...iflwFiles(files).flatMap(checkIflow), ...groovyFiles(files).flatMap(checkGroovy)]
};

const checkIflow = (file: BundleFile): Finding[] => {
    const findings: Finding[] = [];
    for (const block of file.content.split(/<(?:bpmn2:messageFlow|bpmn2:callActivity|bpmn2:serviceTask)/i).slice(1)) {
        const finding = timeoutFinding(file, block);
        if (finding) {
            findings.push(finding);
        }
    }
    return findings;
};

const timeoutFinding = (file: BundleFile, block: string): Finding | undefined => {
    if (!/HTTP/i.test(block) || /EndpointSender|direction::Sender|<value>\s*Sender\s*<\/value>/i.test(block) || !/https?:\/\//i.test(block)) {
        return undefined;
    }
    const timeout = TIMEOUT_KEY.exec(block);
    if (timeout && Number(timeout[1]) > 0) {
        return undefined;
    }
    const index = Math.max(0, file.content.indexOf(block.slice(0, 40)));
    return {
        severity: 'bloqueante',
        rule: 'external-timeout',
        location: location(file.path, file.content, index),
        message: 'Chamada externa sem timeout.',
        suggestion: 'Defina httpRequestTimeout (ou setConnectTimeout e setReadTimeout no Groovy) com um valor maior que zero.'
    };
};

const checkGroovy = (file: BundleFile): Finding[] => {
    if (!HTTP_CALL.test(file.content) || GROOVY_TIMEOUT.test(file.content)) {
        return [];
    }
    return [
        {
            severity: 'bloqueante',
            rule: 'external-timeout',
            location: location(file.path, file.content, file.content.search(HTTP_CALL)),
            message: 'Chamada HTTP no Groovy sem timeout.',
            suggestion: 'Chame setConnectTimeout e setReadTimeout, ou troque por um adapter HTTP com timeout.'
        }
    ];
};
