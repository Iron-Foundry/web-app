import { useEffect, useState } from "react";

const isSame = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** One call for each part of a page's settings that a viewer can save. */
export type Savers<T> = { [K in keyof T]?: (value: T[K], stored: T[K]) => Promise<unknown> };

export interface Settings<T> {
  draft: T;
  isChanged: (key: keyof T) => boolean;
  hasChanges: boolean;
  change: (next: Partial<T>) => void;
  /** Takes a change that the API already stored, such as an uploaded image. Other unsaved changes stay unsaved. */
  store: <K extends keyof T>(key: K, edit: (value: T[K]) => T[K]) => void;
  save: () => Promise<void>;
  undo: () => void;
  isSaving: boolean;
  note: { ok: boolean; text: string } | null;
}

/** The settings of one page with one save for all changed parts, in the order of `savers`. A part that fails stays unsaved, and the others save. */
export function useSettings<T extends object>(load: () => Promise<T>, savers: Savers<T>): { settings: Settings<T> | null; error: string | null } {
  const [stored, setStored] = useState<T | null>(null);
  const [draft, setDraft] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<Settings<T>["note"]>(null);
  const [isSaving, setSaving] = useState(false);
  useEffect(() => { load().then((value) => { setStored(value); setDraft(value); }).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Failed to load config.")); }, []);
  if (!stored || !draft) return { settings: null, error };

  const isChanged = (key: keyof T): boolean => !isSame(draft[key], stored[key]);
  const changed = (Object.keys(savers) as (keyof T)[]).filter(isChanged);

  async function save(): Promise<void> {
    if (!stored || !draft) return;
    setSaving(true);
    setNote(null);
    let failure: string | null = null;
    for (const key of changed) {
      try {
        await savers[key]!(draft[key], stored[key]);
        setStored((old) => ({ ...old!, [key]: draft[key] }));
      } catch (reason) {
        failure ??= reason instanceof Error ? reason.message : "Save failed.";
      }
    }
    setNote(failure === null ? { ok: true, text: "Saved." } : { ok: false, text: failure });
    setSaving(false);
  }

  return {
    error: null,
    settings: {
      draft, isChanged, note, isSaving, save,
      hasChanges: changed.length > 0,
      change: (next) => { setDraft({ ...draft, ...next }); setNote(null); },
      store: (key, edit) => { setStored({ ...stored, [key]: edit(stored[key]) }); setDraft({ ...draft, [key]: edit(draft[key]) }); },
      undo: () => { setDraft(stored); setNote(null); },
    },
  };
}
