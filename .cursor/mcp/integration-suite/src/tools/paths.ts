import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export function resolvePackageRoot(): string {
    return resolve(dirname(fileURLToPath(import.meta.url)), '../..');
}
