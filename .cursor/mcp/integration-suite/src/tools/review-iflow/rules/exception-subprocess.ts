import { groovyFiles, iflwFiles, location } from '@/tools/review-iflow/text.js';
import type { BundleFile, Finding, ReviewRule } from '@/tools/review-iflow/types.js';

const EXCEPTION = /ExceptionSubprocess|errorEventDefinition|triggeredByEvent="true"/i;
const HANDLED = /messageLog|Logger|CamelExceptionCaught|log\.(error|info|warn)|setProperty\(\s*['"]Error/i;

export const exceptionSubprocessRule: ReviewRule = {
    id: 'exception-subprocess',
    check: (files) => files.flatMap((file) => (file.path.endsWith('.iflw') ? checkIflow(file, files) : []))
};

const checkIflow = (file: BundleFile, files: BundleFile[]): Finding[] => {
    if (!EXCEPTION.test(file.content)) {
        return [finding(file, 0, 'Falta Exception Subprocess.', 'Inclua um Exception Subprocess que registre o erro e encerre o processamento.')];
    }
    const handled = [file, ...iflwFiles(files), ...groovyFiles(files)].some((candidate) => HANDLED.test(candidate.content));
    if (handled) {
        return [];
    }
    const index = file.content.search(EXCEPTION);
    return [finding(file, index, 'O Exception Subprocess não loga nem trata o erro.', 'No subprocesso, grave o erro (messageLog ou script) e defina um fim de erro.')];
};

const finding = (file: BundleFile, index: number, message: string, suggestion: string): Finding => ({
    severity: 'bloqueante',
    rule: 'exception-subprocess',
    location: location(file.path, file.content, index),
    message,
    suggestion
});
