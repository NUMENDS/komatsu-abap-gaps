import { useState } from "react";
import type { CSSProperties, ReactNode } from "react";

export type GapTask = {
  id: string;
  title: string;
  status: string;
  execution?: "auto" | "manual";
  detail?: string;
  evidence?: string;
  dependsOn?: string[];
  guide?: { goal: string };
  development_requested_at?: string;
  adjustment_note?: string;
  confirmed_at?: string;
};

export type TaskAction = "develop" | "confirm" | "adjust";

export type GapStage = { number: string; name: string; status: string; tasks?: GapTask[] };

export type ThemeColors = {
  background: string;
  surface: string;
  surfaceRaised: string;
  text: string;
  muted: string;
  border: string;
  accent: string;
  accentText: string;
  danger: string;
  success: string;
  successText: string;
  info: string;
  infoText: string;
  warning: string;
};

export function gapTheme(theme: "light" | "dark"): ThemeColors {
  return theme === "dark"
    ? {
        background: "#15181e", surface: "#20252d", surfaceRaised: "#292f39",
        text: "#f4f6fa", muted: "#bbc3cf", border: "#48515f", accent: "#f0b323",
        accentText: "#171717", danger: "#ffb4ab", success: "#8fe0ae", successText: "#102216",
        info: "#7eb6ff", infoText: "#07111f", warning: "#ffd37a"
      }
    : {
        background: "#ffffff", surface: "#f5f7fa", surfaceRaised: "#ffffff",
        text: "#17202b", muted: "#526071", border: "#c7ced8", accent: "#d69b00",
        accentText: "#171717", danger: "#b42318", success: "#16803c", successText: "#ffffff",
        info: "#1d4e89", infoText: "#ffffff", warning: "#936500"
      };
}

export function capitalizeInitial(text: string): string {
  return text.replace(/^(\s*)(\p{L})/u, (_match, spacing: string, letter: string) =>
    `${spacing}${letter.toLocaleUpperCase("pt-BR")}`
  );
}

type StageProgress = "completed" | "inProgress" | "awaiting" | "validating" | "blocked" | "pending";

export function stageProgress(status: string): StageProgress {
  const normalized = status.normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLocaleLowerCase("pt-BR").replace(/[\s-]+/g, "_");
  if (["concluido", "concluida", "completed", "complete", "done", "finalizado", "finalizada"].includes(normalized)) return "completed";
  if (["em_andamento", "in_progress", "ongoing", "em_execucao", "in_execution"].includes(normalized)) return "inProgress";
  if (["aguardando_confirmacao", "awaiting_confirmation", "em_revisao"].includes(normalized)) return "awaiting";
  if (["validando", "validating"].includes(normalized)) return "validating";
  if (["bloqueado", "bloqueada", "blocked"].includes(normalized)) return "blocked";
  return "pending";
}

export function stageProgressLabel(progress: StageProgress): string {
  if (progress === "completed") return "Concluído";
  if (progress === "inProgress") return "Em andamento";
  if (progress === "awaiting") return "Aguardando confirmação";
  if (progress === "validating") return "Validando no SAP";
  if (progress === "blocked") return "Bloqueado";
  return "Pendente";
}

export function stageWorkLabel(progress: StageProgress, officialProgress: StageProgress): string {
  if (progress === "completed" && officialProgress !== "completed") return "Tarefas concluídas";
  return stageProgressLabel(progress);
}

export function progressColor(progress: StageProgress, colors: ThemeColors): string {
  if (progress === "completed") return colors.success;
  if (progress === "inProgress" || progress === "validating") return colors.accent;
  if (progress === "awaiting") return colors.warning;
  if (progress === "blocked") return colors.danger;
  return colors.muted;
}

export function TaskRow({ task, allTasks, colors, busy, error, onAction }: {
  task: GapTask;
  allTasks: GapTask[];
  colors: ThemeColors;
  busy: boolean;
  error?: string;
  onAction: (action: TaskAction, note?: string) => Promise<boolean>;
}) {
  const [confirming, setConfirming] = useState(false);
  const [adjusting, setAdjusting] = useState(false);
  const [note, setNote] = useState("");
  const progress = stageProgress(task.status);
  const color = progressColor(progress, colors);
  const automatic = task.execution === "auto";
  const pendingDependencies = (task.dependsOn ?? []).filter((id) => stageProgress(allTasks.find((item) => item.id === id)?.status ?? "") !== "completed");
  const canDevelop = automatic && Boolean(task.guide) && (progress === "pending" || progress === "inProgress" || progress === "blocked");
  const started = progress !== "pending";
  const requested = canDevelop && progress === "inProgress" && Boolean(task.development_requested_at);
  const canConfirm = progress === "awaiting" || (!automatic && progress !== "completed" && progress !== "validating");
  const secondary = { ...styles.taskButton, background: "transparent", borderColor: colors.border, color: colors.text };
  const primary = { ...styles.taskButton, background: colors.accent, borderColor: colors.accent, color: colors.accentText };
  const resume = { ...styles.taskButton, background: colors.info, borderColor: colors.info, color: colors.infoText };
  const approve = { ...styles.taskButton, background: colors.success, borderColor: colors.success, color: colors.successText };

  async function confirm() {
    if (await onAction("confirm")) setConfirming(false);
  }

  async function sendAdjustment() {
    if (!note.trim()) return;
    if (await onAction("adjust", note.trim())) {
      setAdjusting(false);
      setNote("");
    }
  }

  return <li style={{ ...styles.taskRow, borderColor: colors.border }}>
    <div style={styles.taskHeader}>
      <span style={styles.stageDetails}>
        <input type="checkbox" checked={progress === "completed"} readOnly aria-label={`${task.title}: ${stageProgressLabel(progress)}`} style={{ width: 16, height: 16, margin: 0, flex: "0 0 auto", accentColor: color }} />
        <span style={{ minWidth: 0 }}>
          <span style={{ color: colors.muted, marginRight: 6 }}>{task.id}</span>
          <span style={{ color: progress === "completed" ? colors.muted : colors.text, textDecoration: progress === "completed" ? "line-through" : "none" }}>{capitalizeInitial(task.title)}</span>
          <span style={{ ...styles.taskBadge, borderColor: automatic ? colors.accent : colors.border, color: automatic ? colors.accent : colors.muted }}>{automatic ? "Automática · IA" : "Manual"}</span>
          {task.detail && <span style={{ ...styles.taskDetail, color: colors.muted }}>{task.detail}</span>}
          {automatic && !task.guide && progress !== "completed" && <span style={{ ...styles.taskDetail, color: colors.muted }}>Guia de execução indisponível.</span>}
          {task.evidence && <span style={{ ...styles.taskDetail, color: colors.muted }}>Evidência: {task.evidence}</span>}
          {task.adjustment_note && progress !== "completed" && <span style={{ ...styles.taskDetail, color: colors.muted }}>Último ajuste solicitado: {task.adjustment_note}</span>}
          {task.confirmed_at && <span style={{ ...styles.taskDetail, color: colors.muted }}>Confirmado em {new Date(task.confirmed_at).toLocaleString("pt-BR")}</span>}
        </span>
      </span>
      <span style={{ ...styles.stageStatus, fontSize: 13, color }}>{stageProgressLabel(progress)}</span>
    </div>

    {(canDevelop || canConfirm) && !confirming && !adjusting && <div style={styles.taskActions}>
      {canDevelop && <button
        type="button"
        disabled={busy || pendingDependencies.length > 0}
        aria-busy={busy}
        title={pendingDependencies.length ? `Depende de ${pendingDependencies.join(", ")}` : undefined}
        onClick={() => void onAction("develop")}
        style={started ? resume : primary}
      >{busy ? "Enviando ao chat…" : started ? "Continuar tarefa" : "Realizar tarefa"}</button>}
      {canDevelop && pendingDependencies.length > 0 && <span style={{ ...styles.taskDetail, marginTop: 0, color: colors.muted }}>Aguardando confirmação de {pendingDependencies.join(", ")}</span>}
      {requested && !busy && <span style={{ ...styles.taskDetail, marginTop: 0, color: colors.muted }}>Contexto enviado ao chat. Se a IA parar no meio, clique de novo para continuar de onde parou.</span>}
      {canConfirm && <button type="button" disabled={busy} onClick={() => setConfirming(true)} style={approve}>{automatic ? "Confirmar desenvolvimento" : "Confirmar conclusão"}</button>}
      {progress === "awaiting" && automatic && <button type="button" disabled={busy} onClick={() => setAdjusting(true)} style={secondary}>Solicitar ajuste</button>}
    </div>}
    {progress === "validating" && <p style={{ ...styles.taskDetail, margin: "6px 0 2px 26px", color: colors.muted }}>A IA está lendo o SAP para validar esta tarefa. Ela fica concluída só se tudo for encontrado.</p>}

    {confirming && <div style={{ ...styles.taskConfirm, borderColor: colors.border }}>
      <p style={{ margin: 0 }}>{automatic
        ? "Confirmo que revisei o desenvolvimento no SAP e ele atende aos critérios de aceite desta tarefa."
        : "Confirmo que realizei esta tarefa manual. A IA vai ler o SAP para validar antes de concluir."}</p>
      <div style={styles.taskActions}>
        <button type="button" disabled={busy} aria-busy={busy} onClick={() => void confirm()} style={approve}>{busy ? "Confirmando…" : "Confirmar"}</button>
        <button type="button" disabled={busy} onClick={() => setConfirming(false)} style={secondary}>Cancelar</button>
      </div>
    </div>}

    {adjusting && <div style={{ ...styles.taskConfirm, borderColor: colors.border }}>
      <label htmlFor={`adjust-${task.id}`} style={{ fontWeight: 600 }}>O que precisa ser ajustado?</label>
      <textarea id={`adjust-${task.id}`} value={note} onChange={(event) => setNote(event.target.value)} style={{ ...styles.textarea, minHeight: 70, margin: "6px 0", background: colors.surfaceRaised, color: colors.text, borderColor: colors.border }} />
      <div style={styles.taskActions}>
        <button type="button" disabled={busy || !note.trim()} aria-busy={busy} onClick={() => void sendAdjustment()} style={primary}>{busy ? "Enviando…" : "Enviar ajuste ao chat"}</button>
        <button type="button" disabled={busy} onClick={() => setAdjusting(false)} style={secondary}>Cancelar</button>
      </div>
    </div>}

    {error && <p role="alert" style={{ ...styles.taskDetail, color: colors.danger }}>{error}</p>}
  </li>;
}

export function MarkdownPreview({ markdown, colors }: { markdown: string; colors: ThemeColors }) {
  if (!markdown.trim()) return null;
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index].trim();
    if (!line || /^(Fonte:|Fonte\s*:)/i.test(line)) {
      index += 1;
      continue;
    }

    const fence = line.match(/^(```+|~~~+)/);
    if (fence) {
      const codeLines: string[] = [];
      index += 1;
      while (index < lines.length && !lines[index].trim().startsWith(fence[1].slice(0, 3))) {
        codeLines.push(lines[index]);
        index += 1;
      }
      if (index < lines.length) index += 1;
      blocks.push(<pre key={`code-${blocks.length}`} style={{ ...styles.markdownCode, background: colors.surface, borderColor: colors.border }}><code>{codeLines.join("\n")}</code></pre>);
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      const level = heading[1].length;
      const HeadingTag = `h${level}` as "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
      blocks.push(<HeadingTag key={`heading-${blocks.length}`} style={{ ...styles.planHeading, fontSize: level === 1 ? 26 : level === 2 ? 22 : level === 3 ? 19 : 17, color: level <= 2 ? colors.text : colors.muted }}>{renderInlineMarkdown(heading[2], colors)}</HeadingTag>);
      index += 1;
      continue;
    }

    if (/^(?:[-*_]\s*){3,}$/.test(line)) {
      blocks.push(<hr key={`rule-${blocks.length}`} style={{ border: 0, borderTop: `1px solid ${colors.border}`, margin: "16px 0" }} />);
      index += 1;
      continue;
    }

    if (index + 1 < lines.length && line.includes("|") && /^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(lines[index + 1])) {
      const headers = splitMarkdownTableRow(line);
      const alignments = splitMarkdownTableRow(lines[index + 1]).map((cell): "left" | "center" | "right" =>
        cell.startsWith(":") && cell.endsWith(":") ? "center" : cell.endsWith(":") ? "right" : "left"
      );
      const rows: string[][] = [];
      index += 2;
      while (index < lines.length && lines[index].trim().includes("|")) {
        rows.push(splitMarkdownTableRow(lines[index]));
        index += 1;
      }
      blocks.push(<div key={`table-${blocks.length}`} style={styles.markdownTableWrap}><table style={{ ...styles.markdownTable, borderColor: colors.border }}><thead><tr>{headers.map((cell, cellIndex) => <th key={cellIndex} style={{ ...styles.markdownCell, background: colors.surface, borderColor: colors.border, textAlign: alignments[cellIndex] }}>{renderInlineMarkdown(cell, colors)}</th>)}</tr></thead><tbody>{rows.map((row, rowIndex) => <tr key={rowIndex}>{headers.map((_header, cellIndex) => <td key={cellIndex} style={{ ...styles.markdownCell, borderColor: colors.border, textAlign: alignments[cellIndex] }}>{renderInlineMarkdown(row[cellIndex] ?? "", colors)}</td>)}</tr>)}</tbody></table></div>);
      continue;
    }

    if (/^>\s?/.test(line)) {
      const quoteLines: string[] = [];
      while (index < lines.length && /^\s*>/.test(lines[index])) {
        quoteLines.push(lines[index].replace(/^\s*>\s?/, ""));
        index += 1;
      }
      blocks.push(<blockquote key={`quote-${blocks.length}`} style={{ ...styles.markdownQuote, borderColor: colors.accent, color: colors.muted }}>{renderInlineMarkdown(quoteLines.join(" "), colors)}</blockquote>);
      continue;
    }

    const unorderedItem = line.match(/^[-*+]\s+(.*)$/);
    const orderedItem = line.match(/^\d+[.)]\s+(.*)$/);
    if (unorderedItem || orderedItem) {
      const ordered = Boolean(orderedItem);
      const items: Array<{ text: string; checked?: boolean }> = [];
      while (index < lines.length) {
        const current = lines[index].trim();
        const item = ordered ? current.match(/^\d+[.)]\s+(.*)$/) : current.match(/^[-*+]\s+(.*)$/);
        if (!item) break;
        const task = item[1].match(/^\[([ xX])\]\s+(.*)$/);
        items.push({ text: task ? task[2] : item[1], checked: task ? task[1].toLowerCase() === "x" : undefined });
        index += 1;
      }
      const ListTag = ordered ? "ol" : "ul";
      blocks.push(<ListTag key={`list-${blocks.length}`} style={styles.markdownList}>{items.map((item, itemIndex) => <li key={itemIndex}>{item.checked !== undefined && <input type="checkbox" checked={item.checked} readOnly aria-label={item.checked ? "Concluído" : "Pendente"} style={{ marginRight: 8, accentColor: colors.accent }} />}{renderInlineMarkdown(item.text, colors)}</li>)}</ListTag>);
      continue;
    }

    const paragraphLines = [line];
    index += 1;
    while (index < lines.length && lines[index].trim() && !isMarkdownBlockStart(lines, index)) {
      paragraphLines.push(lines[index].trim());
      index += 1;
    }
    blocks.push(<p key={`paragraph-${blocks.length}`} style={styles.planParagraph}>{renderInlineMarkdown(paragraphLines.join(" "), colors)}</p>);
  }

  return <div style={{ ...styles.markdown, background: colors.surfaceRaised, borderColor: colors.border }}>{blocks}</div>;
}

function splitMarkdownTableRow(row: string): string[] {
  return row.trim().replace(/^\|/, "").replace(/\|$/, "").split(/(?<!\\)\|/).map((cell) => cell.replace(/\\\|/g, "|").trim());
}

function isMarkdownBlockStart(lines: string[], index: number): boolean {
  const line = lines[index].trim();
  return /^(#{1,6}\s|```|~~~|>|[-*+]\s|\d+[.)]\s|(?:[-*_]\s*){3,}$)/.test(line) ||
    (index + 1 < lines.length && line.includes("|") && /^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(lines[index + 1]));
}

function renderInlineMarkdown(text: string, colors: ThemeColors): ReactNode[] {
  const tokenPattern = /(\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|`([^`]+)`|\*\*(.+?)\*\*|__(.+?)__|~~(.+?)~~|\*([^*\n]+)\*|_([^_\n]+)_)/g;
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = tokenPattern.exec(text)) !== null) {
    if (match.index > lastIndex) nodes.push(text.slice(lastIndex, match.index));
    if (match[2] && match[3]) {
      nodes.push(<a key={`link-${match.index}`} href={match[3]} target="_blank" rel="noreferrer" style={{ color: colors.accent }}>{match[2]}</a>);
    } else if (match[4]) {
      nodes.push(<code key={`inline-code-${match.index}`} style={{ ...styles.markdownInlineCode, background: colors.surface }}>{match[4]}</code>);
    } else if (match[5] || match[6]) {
      nodes.push(<strong key={`strong-${match.index}`}>{renderInlineMarkdown(match[5] ?? match[6], colors)}</strong>);
    } else if (match[7]) {
      nodes.push(<del key={`strike-${match.index}`}>{renderInlineMarkdown(match[7], colors)}</del>);
    } else {
      nodes.push(<em key={`em-${match.index}`}>{renderInlineMarkdown(match[8] ?? match[9], colors)}</em>);
    }
    lastIndex = tokenPattern.lastIndex;
  }
  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes;
}

const styles: Record<string, CSSProperties> = {
  taskButton: { border: "1px solid", borderRadius: 6, padding: "5px 12px", font: "inherit", fontSize: 13, fontWeight: 650, cursor: "pointer" },
  taskRow: { padding: "7px 0", borderBottom: "1px dashed" },
  taskHeader: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 },
  stageDetails: { display: "flex", alignItems: "center", gap: 10, minWidth: 0 },
  taskBadge: { display: "inline-block", marginLeft: 8, border: "1px solid", borderRadius: 999, padding: "0 7px", fontSize: 11, fontWeight: 650, verticalAlign: "middle", whiteSpace: "nowrap" },
  taskDetail: { display: "block", fontSize: 13, marginTop: 2 },
  stageStatus: { display: "inline-flex", alignItems: "center", gap: 5, whiteSpace: "nowrap", fontWeight: 650 },
  taskActions: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, margin: "8px 0 2px 26px" },
  taskConfirm: { margin: "8px 0 2px 26px", padding: "10px 12px", border: "1px solid", borderRadius: 8, fontSize: 14 },
  textarea: { boxSizing: "border-box", width: "100%", minHeight: 110, padding: 12, border: "1px solid", borderRadius: 8, font: "inherit", resize: "vertical" },
  markdownCode: { overflowX: "auto", border: "1px solid", borderRadius: 8, padding: 12, fontSize: 13, lineHeight: 1.5, whiteSpace: "pre" },
  planHeading: { lineHeight: 1.3, margin: "18px 0 8px" },
  markdownTableWrap: { maxWidth: "100%", overflowX: "auto", margin: "12px 0" },
  markdownTable: { borderCollapse: "collapse", width: "100%", fontSize: 14 },
  markdownCell: { border: "1px solid", padding: "8px 10px", verticalAlign: "top" },
  markdownQuote: { borderLeft: "3px solid", margin: "12px 0", padding: "2px 12px" },
  markdownList: { margin: "8px 0", paddingLeft: 24 },
  planParagraph: { margin: "8px 0" },
  markdown: { maxHeight: 520, overflowY: "auto", border: "1px solid", borderRadius: 10, padding: 18, margin: "12px 0", whiteSpace: "normal" },
  markdownInlineCode: { borderRadius: 4, padding: "2px 5px", fontFamily: "ui-monospace, SFMono-Regular, Consolas, monospace", fontSize: "0.9em" }
};
