import fs from 'node:fs';
import path from 'node:path';

// Rode na raiz do projeto: le .cursor/mcp.json e grava a resposta em logs/.
// Uso: node mcp-call.mjs init_agent=args.json adt_execute_class=outro.json
const root = process.cwd();
const mcp = JSON.parse(fs.readFileSync(path.join(root, '.cursor', 'mcp.json'), 'utf8'));
const server = mcp.mcpServers['abap-mcp-local'];
const apiKey = server.headers['X-API-Key'];
const base = 'http://127.0.0.1:3000/mcp';

function parseBody(text) {
  const trimmed = text.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) return JSON.parse(trimmed);
  const events = [];
  for (const block of trimmed.split(/\n\n+/)) {
    const data = block
      .split('\n')
      .filter((line) => line.startsWith('data:'))
      .map((line) => line.slice(5).trim())
      .join('\n');
    if (!data || data === '[DONE]') continue;
    events.push(JSON.parse(data));
  }
  return events.length === 1 ? events[0] : events;
}

async function rpc(sessionId, body) {
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json, text/event-stream',
    'X-API-Key': apiKey,
  };
  if (sessionId) headers['mcp-session-id'] = sessionId;
  const res = await fetch(base, { method: 'POST', headers, body: JSON.stringify(body) });
  const text = await res.text();
  const session = res.headers.get('mcp-session-id');
  return { status: res.status, session, parsed: parseBody(text), raw: text };
}

const logs = path.join(root, 'logs');
fs.mkdirSync(logs, { recursive: true });

const init = await rpc(null, {
  jsonrpc: '2.0',
  id: 1,
  method: 'initialize',
  params: {
    protocolVersion: '2024-11-05',
    capabilities: {},
    clientInfo: { name: 'adobe-forms-agent', version: '0.1.0' },
  },
});

if (!init.session) {
  fs.writeFileSync(path.join(logs, 'mcp-init-fail.txt'), `status ${init.status}\n${init.raw.slice(0, 4000)}`);
  console.log('INIT_FAIL', init.status, init.raw.slice(0, 500));
  process.exit(1);
}

await rpc(init.session, { jsonrpc: '2.0', method: 'notifications/initialized' });

const names = process.argv.slice(2);
const calls = names.length
  ? names.map((spec, index) => {
      const [name, file] = spec.split('=');
      const args = file ? JSON.parse(fs.readFileSync(path.resolve(file), 'utf8')) : {};
      return { id: index + 2, name, args };
    })
  : [{ id: 2, name: 'init_agent', args: { agent_type: 'general' } }];

for (const call of calls) {
  const result = await rpc(init.session, {
    jsonrpc: '2.0',
    id: call.id,
    method: 'tools/call',
    params: { name: call.name, arguments: call.args },
  });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const out = path.join(logs, `${stamp}-${call.name}.txt`);
  const payload = result.parsed ?? result.raw;
  fs.writeFileSync(out, typeof payload === 'string' ? payload : JSON.stringify(payload, null, 2));
  const text = JSON.stringify(payload);
  console.log(`${call.name} status=${result.status} bytes=${text.length} file=${path.basename(out)}`);
}

await fetch(base, {
  method: 'DELETE',
  headers: { 'X-API-Key': apiKey, 'mcp-session-id': init.session },
}).catch(() => {});
