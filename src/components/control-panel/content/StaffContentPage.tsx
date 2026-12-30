import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/api/client";
import { Details } from "@/components/staff/PortalParts";
import { Button } from "@/components/ui/button";
import { registerPage } from "@/lib/permissions";
import { Confirm, useCan } from "../Confirm";
import { ListAndOpen } from "../SettingsParts";

registerPage({
  id: "staff.content",
  label: "Content",
  description: "Restore or permanently delete deprecated content entries.",
});

interface Entry { id: string; title: string; slug: string; page_type: string; deprecated_at: string | null; deprecated_by: { discord_username: string | null; rsn: string | null; avatar: string | null } | null }
interface EntryActs { restore: (entry: Entry) => void; remove: (entry: Entry) => void }

function By({ entry: { deprecated_by: by } }: { entry: Entry }): React.ReactElement {
  if (!by) return <>-</>;
  const name = by.rsn ?? by.discord_username ?? "Unknown";
  return <span className="cp-by">{by.avatar && <img src={by.avatar} alt={name} />}{name}</span>;
}

const Acts = ({ entry, restore, remove }: EntryActs & { entry: Entry }): React.ReactElement => (
  <div className="cp-acts"><Button size="sm" variant="outline" onClick={() => restore(entry)}>Restore</Button><Confirm label="Delete permanently" question="This cannot be undone." onConfirm={() => remove(entry)} /></div>
);

/** The titles at the left, the facts and the two actions of the open one at the right. */
const List = ({ entries, ...acts }: EntryActs & { entries: Entry[] }): React.ReactElement => (
  <ListAndOpen all="All entries" entries={entries.map((entry) => ({ id: entry.id, name: entry.title, note: entry.page_type, body: <><Details facts={[{ label: "Type", value: entry.page_type }, { label: "Slug", value: entry.slug }, { label: "Deprecated at", value: entry.deprecated_at ? new Date(entry.deprecated_at).toLocaleDateString() : "-" }, { label: "By", value: <By entry={entry} /> }]} /><Acts entry={entry} {...acts} /></> }))} />
);

export function StaffContentPage(): React.ReactElement {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [error, setError] = useState("");
  const isAllowed = useCan("resources", "delete");
  const load = useCallback(() => apiFetch<Entry[]>("/content/deprecated-entries").then(setEntries, () => setError("Failed to load the deprecated entries.")), []);
  useEffect(() => { if (isAllowed) void load(); }, [load, isAllowed]);

  const send = (method: string, path: string, failure: string) => (entry: Entry): void => {
    setError("");
    apiFetch(`/content/${entry.page_type}/entries/${entry.id}/${path}`, { method }).then(load, () => setError(failure));
  };
  return (
    <div className="cp-new">
      <div className="cp-head"><div><h1>Deprecated Content</h1><p>Restore or permanently delete deprecated entries.</p></div></div>
      {!isAllowed ? <p className="text-destructive">Requires Senior Moderator or higher.</p> : (
        <div className="cp-stack">
          {error && <p className="text-destructive">{error}</p>}
          {!entries && !error && <p>Loading...</p>}
          {entries?.length === 0 && <p>No deprecated entries.</p>}
          {!!entries?.length && <List entries={entries} restore={send("POST", "restore", "Failed to restore entry.")} remove={send("DELETE", "permanent", "Failed to delete entry.")} />}
        </div>
      )}
    </div>
  );
}
