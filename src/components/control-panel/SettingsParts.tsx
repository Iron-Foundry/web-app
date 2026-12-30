import { useEffect, useState, type ReactNode } from "react";
import { ArrowLeft, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LongList } from "./LongList";
import type { Settings } from "./useSettings";

/** One setting: its name and what it does, and its control. */
export const Setting = ({ label, hint, children }: { label: string; hint?: string; children: ReactNode }): React.ReactElement => (
  <div className="cp-setting"><div><b>{label}</b>{hint && <span>{hint}</span>}</div><div>{children}</div></div>
);

/** A number field. It sends its value when the field is left or Enter is pressed, so a half-typed number changes nothing. */
export function Num({ label, value, step = 1, onChange }: { label: string; value: number; step?: number; onChange: (value: number) => void }): React.ReactElement {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  const send = (): void => { const next = parseFloat(text); if (Number.isNaN(next)) setText(String(value)); else if (next !== value) onChange(next); };
  return <Input type="number" step={step} aria-label={label} className="cp-num" value={text} onChange={(event) => setText(event.target.value)} onBlur={send} onKeyDown={(event) => { if (event.key === "Enter") send(); }} />;
}

export const Remove = ({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }): React.ReactElement => <button type="button" className="cp-remove" aria-label={label} onClick={onClick} disabled={disabled}><X aria-hidden="true" /></button>;

export function SettingsBar<T>({ settings: { note, hasChanges, isSaving, save, undo } }: { settings: Settings<T> }): React.ReactElement {
  return (
    <div className="cp-savebar">
      {note ? <span role="status" data-ok={note.ok || undefined}>{note.text}</span> : hasChanges && <span data-plain="">Unsaved changes</span>}
      <Button variant="outline" onClick={undo} disabled={!hasChanges || isSaving}>Undo</Button>
      <Button onClick={() => void save()} disabled={!hasChanges || isSaving}>{isSaving ? "Saving..." : "Save changes"}</Button>
    </div>
  );
}

export interface Entry { id: string; name: ReactNode; note?: ReactNode; body: ReactNode }

/** The entries at the left, the open one at the right. A narrow screen shows one of the two. */
export function ListAndOpen({ entries, all }: { entries: Entry[]; all: string }): React.ReactElement {
  const [open, setOpen] = useState<string | null>(null);
  const entry = entries.find((one) => one.id === open) ?? entries[0]!;
  return (
    <div className="cp-reader" data-detail={open ? "" : undefined}>
      <div className="cp-lines"><LongList size={48} openKey={open} lines={entries.map((one) => ({ key: one.id, body: <button type="button" aria-current={one === entry ? "true" : undefined} onClick={() => setOpen(one.id)}><b>{one.name}</b><span>{one.note}</span></button> }))} /></div>
      <section>
        <button type="button" className="cp-back" onClick={() => setOpen(null)}><ArrowLeft aria-hidden="true" />{all}</button>
        <div className="cp-stack" key={entry.id}><h2 className="font-rs-bold">{entry.name}</h2>{entry.body}</div>
      </section>
    </div>
  );
}

/** A message of the bot, in the colours of Discord. */
export const BotMessage = ({ accent, children }: { accent: string; children: ReactNode }): React.ReactElement => (
  <div className="cp-message"><p><b>Iron Foundry</b> <span>App</span></p><div style={{ borderLeftColor: accent }}>{children}</div></div>
);

/** An emoji of a setting. A server emoji is an image. */
export function Emoji({ value }: { value: string | null }): React.ReactElement | null {
  const custom = value?.match(/<(a?):(\w+):(\d+)>/);
  if (custom) return <img className="cp-emoji" src={`https://cdn.discordapp.com/emojis/${custom[3]}.${custom[1] ? "gif" : "png"}`} alt={custom[2]} />;
  return value ? <span>{value}</span> : null;
}
