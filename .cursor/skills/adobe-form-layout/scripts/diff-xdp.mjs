import fs from 'fs';

// Uso: node diff-xdp.mjs antes.xdp depois.xdp
// Mostra a primeira diferenca. O Workbench reordena atributo, entao procure o texto, nao o byte.
const [fileA, fileB] = process.argv.slice(2);
if (!fileA || !fileB) {
  console.error('uso: node diff-xdp.mjs antes.xdp depois.xdp');
  process.exit(1);
}
const a = fs.readFileSync(fileA);
const b = fs.readFileSync(fileB);
let p = 0;
while (p < a.length && p < b.length && a[p] === b[p]) p += 1;
if (p === a.length && p === b.length) {
  console.log('iguais', a.length, 'bytes');
  process.exit(0);
}
console.log('bytes', a.length, b.length, 'offset', p);
console.log('BEFORE', a.subarray(Math.max(0, p - 40), p + 80).toString('utf8'));
console.log('AFTER ', b.subarray(Math.max(0, p - 40), p + 80).toString('utf8'));
