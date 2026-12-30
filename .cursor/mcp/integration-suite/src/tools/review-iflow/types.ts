export type Severity = 'bloqueante' | 'alerta' | 'sugestão';

export interface BundleFile {
    path: string;
    content: string;
}

export interface Finding {
    severity: Severity;
    rule: string;
    location: string;
    message: string;
    suggestion: string;
}

export interface ReviewRule {
    id: string;
    check: (files: BundleFile[]) => Finding[];
}

export interface ReviewReport {
    findings: Finding[];
    summary: Record<Severity, number>;
    score: number;
}
