import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

// Uso: node decode-xdp.mjs logs/saida.txt forms/NOME.xdp [PREFIXO]
const log = process.argv[2];
const outFile = process.argv[3];
const prefix = process.argv[4] || 'XDP';
if (!log || !outFile) {
  console.error('uso: node decode-xdp.mjs logs/saida.txt forms/NOME.xdp [PREFIXO]');
  process.exit(1);
}
const j = JSON.parse(fs.readFileSync(log, 'utf8'));
let t = (j.result.content || []).map((c) => c.text || '').join('\n');
const cut = t.indexOf('\n\n---\n# ABAP-MCP');
if (cut > 0) t = t.slice(0, cut);

const lines = t.split(/\r?\n/);
const blocks = [];
let expected = 0;
for (const line of lines) {
  const m = line.match(new RegExp(`^${prefix} (\\d+)/(\\d+) (.+)$`));
  if (!m) continue;
  const index = Number(m[1]);
  expected = Number(m[2]);
  blocks[index] = m[3];
}
const missing = [];
for (let i = 1; i <= expected; i += 1) {
  if (!blocks[i]) missing.push(i);
}
if (!expected || missing.length) {
  console.log(t.slice(0, 1500));
  console.error('missing blocks', missing.join(','), 'expected', expected);
  process.exit(1);
}
const b64 = blocks.slice(1).join('');
const raw = Buffer.from(b64, 'base64');
fs.mkdirSync(path.dirname(path.resolve(outFile)), { recursive: true });
fs.writeFileSync(outFile, raw);
const hash = crypto.createHash('sha256').update(raw).digest('hex').toUpperCase();
console.log(JSON.stringify({
  blocks: expected,
  b64Len: b64.length,
  bytes: raw.length,
  sha256: hash,
  head: raw.subarray(0, 120).toString('utf8'),
  file: outFile,
}, null, 2));
