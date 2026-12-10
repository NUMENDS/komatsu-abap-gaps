import { useRef, useState } from "react";
import { gapTitle } from "./tower-data";
import type { GapCardData } from "./tower-data";
import type { CommitScope, PendingChanges } from "./tower-commit";
import "./commit-action.css";

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

function GapOption({ gapId, gap, files, checked, toggle }: { gapId: string; gap?: GapCardData; files: number; checked: boolean; toggle: () => void }) {
  return <label className="ct-commit-option">
    <input type="checkbox" checked={checked} onChange={toggle} />
    <span>
      <code>{gapId}</code>
      <strong>{gap ? gapTitle(gap) : gapId}</strong>
      <small>{files ? plural(files, "arquivo alterado", "arquivos alterados") : "Sem alterações (só transcrição do dia, se houver)"}</small>
    </span>
  </label>;
}

export function CommitAction({ gaps, disabled, load, submit }: {
  gaps: GapCardData[];
  disabled: boolean;
  load: () => Promise<PendingChanges>;
  submit: (scope: CommitScope, gapIds: string[]) => Promise<boolean>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [changes, setChanges] = useState<PendingChanges | null>(null);
  const [problem, setProblem] = useState("");
  const [scope, setScope] = useState<CommitScope>("gaps");
  const [selected, setSelected] = useState<string[]>([]);
  const [sending, setSending] = useState(false);

  async function open() {
    setChanges(null);
    setProblem("");
    setScope("gaps");
    setSelected([]);
    dialog.current?.showModal();
    try {
      setChanges(await load());
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "Não foi possível ler as alterações do repositório.");
    }
  }

  async function confirm() {
    setSending(true);
    const sent = await submit(scope, scope === "gaps" ? selected : []);
    setSending(false);
    if (sent) dialog.current?.close();
  }

  const toggle = (gapId: string) => setSelected((current) =>
    current.includes(gapId) ? current.filter((id) => id !== gapId) : [...current, gapId]);
  const options = [...(changes?.gaps ?? [])].sort((a, b) => b.files.length - a.files.length || a.gapId.localeCompare(b.gapId));
  const total = changes ? changes.others.length + changes.gaps.reduce((sum, gap) => sum + gap.files.length, 0) : 0;
  const ready = Boolean(changes) && (scope === "all" || selected.length > 0);

  return <>
    <button type="button" className="factory-button factory-header-link" onClick={() => void open()} disabled={disabled}>Commit</button>
    <dialog ref={dialog} className="ct-commit-dialog" aria-labelledby="ct-commit-title">
      <h2 id="ct-commit-title">Commit com /adeus</h2>
      <p className="ct-muted">O agente exporta as transcrições do dia, faz o commit e o push pela skill /adeus.</p>
      <div className="ct-actions" role="group" aria-label="Escopo do commit">
        <button type="button" className="ct-filter" aria-pressed={scope === "gaps"} onClick={() => setScope("gaps")}>Por GAP</button>
        <button type="button" className="ct-filter" aria-pressed={scope === "all"} onClick={() => setScope("all")}>Tudo</button>
      </div>
      {problem && <p className="ct-message" role="alert">{problem}</p>}
      {!changes && !problem && <p role="status">Lendo as alterações do repositório…</p>}
      {changes && scope === "gaps" && <fieldset className="ct-commit-list">
        <legend>Selecione os GAPs</legend>
        {options.map(({ gapId, files }) => <GapOption key={gapId} gapId={gapId} gap={gaps.find((gap) => gap.gapId === gapId)}
          files={files.length} checked={selected.includes(gapId)} toggle={() => toggle(gapId)} />)}
      </fieldset>}
      {changes && scope === "all" && <p className="ct-commit-summary">
        {plural(total, "arquivo alterado", "arquivos alterados")} no repositório
        {changes.others.length > 0 && ` (${changes.others.length} fora das pastas de GAP: skills, rules, commands, ferramentas)`}.
        Todos entram no commit.
      </p>}
      <div className="ct-commit-footer">
        <button type="button" className="factory-button" onClick={() => dialog.current?.close()} disabled={sending}>Cancelar</button>
        <button type="button" className="factory-button factory-primary" onClick={() => void confirm()} disabled={!ready || sending}>
          {scope === "all" ? "Commitar tudo" : `Commitar ${plural(selected.length, "GAP", "GAPs")}`}
        </button>
      </div>
    </dialog>
  </>;
}
