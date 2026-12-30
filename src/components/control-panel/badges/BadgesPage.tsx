import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { apiFetch } from "@/api/client";
import { Button } from "@/components/ui/button";
import { registerPage } from "@/lib/permissions";
import { Confirm, useCan } from "../Confirm";
import { LongList } from "../LongList";
import { BadgeForm } from "./BadgeForm";
import { BadgePreview, type BadgeEntry } from "./BadgePreview";
import { Holders } from "./Holders";

registerPage({
  id: "staff.badges",
  label: "Staff - Badges",
  description: "Create and assign profile badges to members.",
});

interface Shown { badges: BadgeEntry[]; isNew: boolean; setNew: (isNew: boolean) => void; onSaved: (badge: BadgeEntry) => void; remove: (badge: BadgeEntry) => void }

function Delete({ badge, remove }: { badge: BadgeEntry; remove: (badge: BadgeEntry) => void }): React.ReactElement | null {
  return useCan("staff.badges", "delete") ? <Confirm label="Delete" question="All members lose this badge." onConfirm={() => remove(badge)} /> : null;
}

/** The badges at the left. The open one shows its fields and its members at the right. */
function List({ badges, isNew, setNew, onSaved, remove }: Shown): React.ReactElement {
  const [open, setOpen] = useState<string | null>(null);
  const badge = badges.find((one) => one.id === open) ?? badges[0];
  return (
    <div className="cp-reader" data-detail={open || isNew ? "" : undefined}>
      <div className="cp-lines"><LongList size={48} openKey={open} lines={badges.map((one) => ({ key: one.id, body: <button type="button" aria-label={one.name} aria-current={one === badge && !isNew ? "true" : undefined} onClick={() => { setNew(false); setOpen(one.id); }}><BadgePreview badge={one} /></button> }))} /></div>
      <section>
        <button type="button" className="cp-back" onClick={() => { setNew(false); setOpen(null); }}><ArrowLeft aria-hidden="true" />All badges</button>
        {isNew ? <div className="cp-stack"><h2 className="font-rs-bold">New Badge</h2><BadgeForm badge={null} onSaved={(saved) => { onSaved(saved); setOpen(saved.id); }} onCancel={() => setNew(false)} /></div>
          : badge && <div className="cp-badge" key={badge.id}><div className="cp-stack"><h2 className="font-rs-bold">{badge.name}</h2><BadgeForm badge={badge} onSaved={onSaved} /><div><Delete badge={badge} remove={remove} /></div></div><div className="cp-stack"><h2 className="font-rs-bold">Members</h2><Holders badge={badge} /></div></div>}
      </section>
    </div>
  );
}

export function BadgesPage(): React.ReactElement {
  const [badges, setBadges] = useState<BadgeEntry[] | null>(null);
  const [isNew, setNew] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { apiFetch<BadgeEntry[]>("/badges").then(setBadges, () => setError("Failed to load the badges.")); }, []);
  const onSaved = (badge: BadgeEntry): void => { setBadges((all) => (all!.some((one) => one.id === badge.id) ? all!.map((one) => (one.id === badge.id ? badge : one)) : [...all!, badge])); setNew(false); };
  const remove = (badge: BadgeEntry): void => { apiFetch(`/badges/${badge.id}`, { method: "DELETE" }).then(() => setBadges((all) => all!.filter((one) => one.id !== badge.id)), (reason: Error) => setError(reason.message)); };
  return (
    <div className="cp-new">
      <div className="cp-head"><div><h1>Badges</h1><p>Create and assign profile badges to members.</p></div><Button disabled={!badges} onClick={() => setNew(true)}>New badge</Button></div>
      {error && <p className="text-destructive">{error}</p>}
      {!badges && !error && <p>Loading...</p>}
      {badges?.length === 0 && !isNew && <p>No badges created yet.</p>}
      {badges && <List badges={badges} isNew={isNew} setNew={setNew} onSaved={onSaved} remove={remove} />}
    </div>
  );
}
