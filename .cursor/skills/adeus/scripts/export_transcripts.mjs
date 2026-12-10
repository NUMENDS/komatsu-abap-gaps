/**
 * Exporta, para a pasta de cada item mapeado (GAP, ticket, feature...), as
 * transcrições dos chats do Cursor de um dia.
 *
 * Configuração (primeira encontrada, mesclada sobre os padrões):
 *   --config <arquivo>  >  <repo>/.cursor/adeus.json  >  <skill>/config.json
 *
 * Uso:
 *   node export_transcripts.mjs [--repo RAIZ] [--config ARQ] [--date AAAA-MM-DD]
 *                               [--items ID1,ID2] [--transcripts PASTA] [--dry-run] [--print-config]
 */

import { readdirSync, readFileSync, writeFileSync, mkdirSync, statSync, existsSync } from "node:fs";
import { execSync } from "node:child_process";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SKILL_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const DEFAULTS = {
  mappingFile: "chats.tmp.json",
  itemLabel: "item",
  itemGlob: null,
  transcriptDir: "transcricoes",
  fileName: "transcricao_{prefix}-{date}.md",
  prefixParts: 2,
  transcriptsRoot: null,
  assistantLabel: "Cursor",
  git: {
    branch: "main",
    remote: "origin",
    commitMessage: "chore(adeus): {date} {ids}",
  },
};

const MONTHS = {
  jan: 1, feb: 2, fev: 2, mar: 3, apr: 4, abr: 4, may: 5,
  mai: 5, jun: 6, jul: 7, aug: 8, ago: 8, sep: 9, set: 9,
  oct: 10, out: 10, nov: 11, dec: 12, dez: 12,
};
const TIMESTAMP_RE = /<timestamp>(.*?)<\/timestamp>/s;
const DATE_RE = /([A-Za-z]{3})[a-z]*\.?\s+(\d{1,2}),\s*(\d{4})/;
const USER_QUERY_RE = /<user_query>(.*?)<\/user_query>/gs;
const SYSTEM_TAG_RE = /<(timestamp|attached_files|system_reminder|system_notification|open_and_recently_viewed_files|user_info|rules|agent_skills)\b.*?<\/\1>/gs;

function isDir(p) {
  try {
    return statSync(p).isDirectory();
  } catch {
    return false;
  }
}

function isFile(p) {
  try {
    return statSync(p).isFile();
  } catch {
    return false;
  }
}

function gitRoot(cwd) {
  try {
    return execSync("git rev-parse --show-toplevel", { cwd, stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
  } catch {
    return cwd;
  }
}

function loadConfig(repo, explicit) {
  const candidates = explicit
    ? [path.resolve(explicit)]
    : [path.join(repo, ".cursor", "adeus.json"), path.join(SKILL_DIR, "config.json")];
  for (const file of candidates) {
    if (!existsSync(file)) continue;
    const custom = JSON.parse(readFileSync(file, "utf8"));
    return {
      source: file,
      config: { ...DEFAULTS, ...custom, git: { ...DEFAULTS.git, ...(custom.git || {}) } },
    };
  }
  if (explicit) throw new Error(`config não encontrada: ${explicit}`);
  return { source: null, config: DEFAULTS };
}

function parseTimestampDate(text) {
  const match = TIMESTAMP_RE.exec(text);
  if (!match) return null;
  const dateMatch = DATE_RE.exec(match[1]);
  if (!dateMatch) return null;
  const month = MONTHS[dateMatch[1].toLowerCase()];
  if (!month) return null;
  return new Date(Number(dateMatch[3]), month - 1, Number(dateMatch[2]));
}

function dateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function cleanUserText(text) {
  const queries = [...text.matchAll(USER_QUERY_RE)].map((q) => q[1].trim());
  if (queries.length) return queries.join("\n\n");
  return text.replace(SYSTEM_TAG_RE, "").trim();
}

function messageText(entry) {
  const parts = entry?.message?.content;
  if (typeof parts === "string") return parts;
  if (!Array.isArray(parts)) return "";
  return parts
    .filter((p) => p?.type === "text" && p.text)
    .map((p) => p.text.trim())
    .join("\n\n")
    .trim();
}

function loadTurns(jsonl) {
  const fallback = new Date(statSync(jsonl).mtime);
  fallback.setHours(0, 0, 0, 0);
  let current = null;
  const turns = [];
  for (const line of readFileSync(jsonl, "utf8").split(/\r?\n/)) {
    if (!line.trim()) continue;
    let entry;
    try {
      entry = JSON.parse(line);
    } catch {
      continue;
    }
    const role = entry.role;
    if (role !== "user" && role !== "assistant") continue;
    const raw = messageText(entry);
    let text;
    if (role === "user") {
      current = parseTimestampDate(raw) || current;
      text = cleanUserText(raw);
    } else {
      text = raw;
    }
    if (text) turns.push([current || fallback, role, text]);
  }
  return turns;
}

function transcriptRoots(override) {
  if (override) return [path.resolve(override)];
  const projects = path.join(homedir(), ".cursor", "projects");
  let names = [];
  try {
    names = readdirSync(projects);
  } catch {
    return [];
  }
  return names
    .map((name) => path.join(projects, name, "agent-transcripts"))
    .filter(isDir)
    .sort();
}

function findJsonl(chatId, roots) {
  for (const root of roots) {
    for (const candidate of [path.join(root, chatId, `${chatId}.jsonl`), path.join(root, `${chatId}.jsonl`)]) {
      if (isFile(candidate)) return candidate;
    }
  }
  return null;
}

function globDirs(base, pattern) {
  const toRegex = (segment) =>
    new RegExp(`^${segment.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".")}$`);
  let current = [base];
  for (const segment of pattern.split(/[\\/]/).filter(Boolean)) {
    const regex = toRegex(segment);
    const next = [];
    for (const dir of current) {
      let entries = [];
      try {
        entries = readdirSync(dir, { withFileTypes: true });
      } catch {
        continue;
      }
      for (const e of entries) if (e.isDirectory() && regex.test(e.name)) next.push(path.join(dir, e.name));
    }
    current = next;
  }
  return current.sort();
}

function fill(template, values) {
  return template.replace(/\{(\w+)\}/g, (all, key) => (key in values ? values[key] : all));
}

function transcriptName(config, itemId, day) {
  const slug = itemId.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
  const prefix = slug.split("_").slice(0, Math.max(1, config.prefixParts)).join("_");
  return fill(config.fileName, { id: itemId, slug, prefix, date: dateKey(day) });
}

function loadMapping(repo, config) {
  const mappingPath = path.join(repo, config.mappingFile);
  if (!isFile(mappingPath)) return new Map();
  const data = JSON.parse(readFileSync(mappingPath, "utf8"));
  const groups = new Map();
  for (const chat of data.chats || []) {
    const chatId = chat.chat_id;
    let itemId = chat.item_id || chat.gap_id || chat.id || "";
    const itemPath = chat.item_path || chat.gap_path || chat.path;
    let itemDir;
    if (itemPath) {
      itemDir = path.resolve(repo, itemPath);
    } else if (itemId && config.itemGlob) {
      const found = globDirs(repo, fill(config.itemGlob, { id: itemId }));
      if (!found.length) {
        console.log(`[aviso] ${itemId}: pasta do ${config.itemLabel} não encontrada`);
        continue;
      }
      itemDir = found[0];
    } else {
      console.log(`[aviso] chat ${chatId}: sem caminho do ${config.itemLabel} no mapeamento`);
      continue;
    }
    itemId = itemId || path.basename(itemDir);
    if (!chatId) continue;
    if (!groups.has(itemDir)) groups.set(itemDir, [itemId, []]);
    const ids = groups.get(itemDir)[1];
    if (!ids.includes(chatId)) ids.push(chatId);
  }
  return groups;
}

function render(config, itemId, day, chats) {
  const now = new Date();
  const hours = -now.getTimezoneOffset() / 60;
  const sign = hours >= 0 ? "+" : "";
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");
  const lines = [
    `# ${itemId} — ${dateKey(day)}`,
    `_Exported on ${now.getMonth() + 1}/${now.getDate()}/${now.getFullYear()} at ${hh}:${mm}:${ss} GMT${sign}${hours} from Cursor (/adeus)_`,
    "",
  ];
  for (const [chatId, turns] of chats) {
    lines.push("---", "", `## Chat \`${chatId}\``, "");
    for (const [role, text] of turns) {
      lines.push("---", "", role === "user" ? "**User**" : `**${config.assistantLabel}**`, "", text, "");
    }
  }
  return `${lines.join("\n").trimEnd()}\n`;
}

function parseArgs(argv) {
  const args = { repo: null, config: null, date: dateKey(new Date()), items: null, transcripts: null, dryRun: false, printConfig: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--repo") args.repo = path.resolve(argv[++i]);
    else if (arg === "--config") args.config = argv[++i];
    else if (arg === "--date") args.date = argv[++i];
    else if (arg === "--items") args.items = argv[++i].split(",").map((id) => id.trim()).filter(Boolean);
    else if (arg === "--transcripts") args.transcripts = argv[++i];
    else if (arg === "--dry-run") args.dryRun = true;
    else if (arg === "--print-config") args.printConfig = true;
  }
  return args;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const repo = args.repo || gitRoot(process.cwd());
  const { source, config } = loadConfig(repo, args.config);

  if (args.printConfig) {
    console.log(JSON.stringify({ repo, source, ...config }, null, 2));
    return;
  }

  const [year, month, dayNum] = args.date.split("-").map(Number);
  const day = new Date(year, month - 1, dayNum);
  const dayText = dateKey(day);
  const roots = transcriptRoots(args.transcripts || (config.transcriptsRoot && path.resolve(repo, config.transcriptsRoot)));
  const exported = [];

  const selected = args.items && new Set(args.items.map((id) => id.toUpperCase()));
  const groups = [...loadMapping(repo, config).entries()]
    .filter(([, [itemId]]) => !selected || selected.has(itemId.toUpperCase()))
    .sort((a, b) => a[0].localeCompare(b[0]));
  for (const [itemDir, [itemId, chatIds]] of groups) {
    const chats = [];
    for (const chatId of chatIds) {
      const jsonl = findJsonl(chatId, roots);
      if (!jsonl) {
        console.log(`[aviso] ${itemId}: transcrição do chat ${chatId} não encontrada nesta máquina`);
        continue;
      }
      const mtime = new Date(statSync(jsonl).mtime);
      mtime.setHours(0, 0, 0, 0);
      if (mtime < day) continue;
      const turns = loadTurns(jsonl)
        .filter(([d]) => dateKey(d) === dayText)
        .map(([, role, text]) => [role, text]);
      if (turns.length) chats.push([chatId, turns]);
    }
    if (!chats.length) continue;
    const target = path.join(itemDir, config.transcriptDir, transcriptName(config, itemId, day));
    console.log(`${itemId}: ${chats.length} chat(s) -> ${path.relative(repo, target)}`);
    if (!args.dryRun) {
      mkdirSync(path.dirname(target), { recursive: true });
      writeFileSync(target, render(config, itemId, day, chats), "utf8");
    }
    exported.push(itemId);
  }

  console.log(`${exported.length} ${config.itemLabel}(s) com transcrição em ${dayText}${exported.length ? `: ${exported.join(" ")}` : ""}`);
  const ids = args.items ? args.items.join(" ") : exported.join(" ");
  console.log(`commit sugerido: ${fill(config.git.commitMessage, { date: dayText, ids }).trim()}`);
}

main();
