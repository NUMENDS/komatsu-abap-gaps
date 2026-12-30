import type { BundleFile } from '@/tools/review-iflow/types.js';

export function lineOf(content: string, index: number): number {
    return content.slice(0, Math.max(0, index)).split('\n').length;
}

export function groovyFiles(files: BundleFile[]): BundleFile[] {
    return files.filter((file) => file.path.endsWith('.groovy') || file.path.endsWith('.gsh'));
}

export function iflwFiles(files: BundleFile[]): BundleFile[] {
    return files.filter((file) => file.path.endsWith('.iflw'));
}

export function location(path: string, content: string, index: number): string {
    return `${path}:${lineOf(content, index)}`;
}
