import AdmZip from 'adm-zip';
import { appendFile, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';

import type { ArtifactFile } from '@/types/cpi-models.js';
import { CpiError } from '@/types/errors.js';

export interface BundleFile {
    path: string;
    content: string;
}

export interface BundleWorkspace {
    materialize: (id: string, zip: Buffer) => Promise<string>;
    readAsText: (folder: string) => Promise<string>;
    readRelative: (folder: string, relativePath: string) => Promise<string>;
    readBundle: (bundlePath: string) => Promise<BundleFile[]>;
    patchFiles: (folder: string, files: ArtifactFile[]) => Promise<void>;
    pack: (folder: string) => Promise<Buffer>;
    packDirectory: (folder: string) => Promise<Buffer>;
    remove: (folder: string) => Promise<void>;
}

const TEXT_EXTENSIONS = new Set(['.iflw', '.groovy', '.gsh', '.js', '.xml', '.properties', '.prop', '.json', '.txt', '.mf', '.propdef']);

const assertInside = (folder: string, relativePath: string): string => {
    const root = resolve(folder);
    const target = resolve(root, relativePath);
    if (target !== root && !target.startsWith(`${root}${sep}`)) {
        throw new CpiError(`File path escapes the artifact root: ${relativePath}`);
    }
    return target;
};

const walkFiles = async (folder: string): Promise<string[]> => {
    const entries = await readdir(folder, { withFileTypes: true });
    const files: string[] = [];
    for (const entry of entries) {
        const full = join(folder, entry.name);
        if (entry.isDirectory()) {
            files.push(...(await walkFiles(full)));
        } else if (entry.isFile()) {
            files.push(full);
        }
    }
    return files;
};

export function createBundleWorkspace(): BundleWorkspace {
    return {
        materialize: async (id, zip) => {
            const safeId = id.replace(/[^a-zA-Z0-9._-]/g, '_');
            const folder = join(tmpdir(), 'numen-integration-suite', `${safeId}-${Date.now()}`);
            await mkdir(folder, { recursive: true });
            const archive = new AdmZip(zip);
            archive.extractAllTo(folder, true);
            return folder;
        },
        readAsText: async (folder) => {
            const files = await walkFiles(folder);
            const chunks: string[] = [];
            for (const file of files.sort()) {
                const rel = relative(folder, file).split(sep).join('/');
                const content = await readFile(file, 'utf8');
                chunks.push(`${rel}\n---begin-of-file---\n${content}\n---end-of-file---\n`);
            }
            return chunks.join('\n');
        },
        readRelative: async (folder, relativePath) => readIfPresent(assertInside(folder, relativePath)),
        readBundle: async (bundlePath) => readBundleFiles(bundlePath),
        patchFiles: async (folder, files) => {
            for (const file of files) {
                const target = assertInside(folder, file.filepath);
                await mkdir(dirname(target), { recursive: true });
                if (file.appendMode) {
                    await appendFile(target, file.content);
                } else {
                    await writeFile(target, file.content);
                }
            }
        },
        pack: async (folder) => bufferOf(folder),
        packDirectory: async (folder) => bufferOf(folder),
        remove: async (folder) => {
            await rm(folder, { recursive: true, force: true });
        }
    };
}

const readIfPresent = async (target: string): Promise<string> => {
    try {
        return await readFile(target, 'utf8');
    } catch (ignore) {
        if (ignore instanceof Error && 'code' in ignore && ignore.code === 'ENOENT') {
            return '';
        }
        throw ignore;
    }
};

const readBundleFiles = async (bundlePath: string): Promise<BundleFile[]> => {
    const info = await stat(bundlePath).catch(() => {
        throw new CpiError(`Bundle path not found: ${bundlePath}`);
    });
    if (info.isFile()) {
        return readZip(bundlePath);
    }
    return listText(bundlePath);
};

const readZip = async (bundlePath: string): Promise<BundleFile[]> => {
    const workspace = createBundleWorkspace();
    const folder = await workspace.materialize('bundle', await readFile(bundlePath));
    try {
        return await listText(folder);
    } finally {
        await workspace.remove(folder);
    }
};

const listText = async (folder: string): Promise<BundleFile[]> => {
    const files = await walkFiles(folder);
    const listed: BundleFile[] = [];
    for (const file of files.sort()) {
        if (!TEXT_EXTENSIONS.has(extname(file).toLowerCase())) {
            continue;
        }
        listed.push({ path: relative(folder, file).split(sep).join('/'), content: await readFile(file, 'utf8') });
    }
    return listed;
};

const bufferOf = (folder: string): Buffer => {
    const archive = new AdmZip();
    archive.addLocalFolder(folder);
    return archive.toBuffer();
};
