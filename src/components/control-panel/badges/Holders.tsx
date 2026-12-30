import { useEffect, useState } from "react";
import { apiFetch } from "@/api/client";
import { Input } from "@/components/ui/input";
import { LongList } from "../LongList";
import { Remove } from "../SettingsParts";
import type { BadgeEntry } from "./BadgePreview";

interface Holder { discord_user_id: number; username: string; rsn: string | null; assigned_at: string | null }
interface Found { discord_user_id: number; discord_username: string; rsn: string | null }

/** The members with a badge, and a search that gives it to one more. */
export function Holders({ badge }: { badge: BadgeEntry }): React.ReactElement {
  const [holders, setHolders] = useState<Holder[] | null>(null);
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<Found[]>([]);
  const [error, setError] = useState("");
  const fail = (reason: unknown): void => setError(reason instanceof Error ? reason.message : "The request failed.");

  useEffect(() => { apiFetch<Holder[]>(`/badges/${badge.id}/members`).then(setHolders, () => setError("Failed to load the members of this badge.")); }, [badge.id]);
  useEffect(() => {
    const search = query.trim();
    if (!search) { setFound([]); return; }
    let isCurrent = true;
    const timer = setTimeout(() => { apiFetch<Found[]>(`/staff/members?${new URLSearchParams({ search })}`).then((all) => { if (isCurrent) setFound(all); }, fail); }, 250);
    return () => { isCurrent = false; clearTimeout(timer); };
  }, [query]);

  function assign({ discord_user_id, discord_username, rsn }: Found): void {
    setError("");
    apiFetch(`/badges/${badge.id}/assign`, { method: "POST", body: JSON.stringify({ discord_user_id }) }).then(() => {
      setHolders((all) => [...(all ?? []), { discord_user_id, username: discord_username, rsn, assigned_at: new Date().toISOString() }]);
      setQuery("");
    }, fail);
  }
  function revoke(id: number): void {
    apiFetch(`/badges/${badge.id}/assign/${id}`, { method: "DELETE" }).then(() => setHolders((all) => all!.filter((one) => one.discord_user_id !== id)), fail);
  }
  const free = found.filter((one) => !holders?.some((holder) => holder.discord_user_id === one.discord_user_id)).slice(0, 8);
  return (
    <div className="cp-stack">
      <Input aria-label={`Assign ${badge.name}`} placeholder="Assign: search by RSN or username..." value={query} onChange={(event) => setQuery(event.target.value)} />
      {free.length > 0 && <ul className="cp-kinds">{free.map((one) => <li key={one.discord_user_id}><button type="button" onClick={() => assign(one)}><b>{one.rsn ?? one.discord_username}</b>{one.rsn && <span>{one.discord_username}</span>}</button></li>)}</ul>}
      {error && <p className="text-destructive">{error}</p>}
      {!holders && !error && <p>Loading...</p>}
      {holders?.length === 0 && <p>No members assigned yet.</p>}
      {!!holders?.length && <div><LongList size={41} lines={holders.map((one) => ({ key: String(one.discord_user_id), body: <div className="cp-holder"><span><b>{one.rsn ?? one.username}</b>{one.rsn && <span>{one.username}</span>}</span><Remove label={`Remove ${badge.name} from ${one.rsn ?? one.username}`} onClick={() => revoke(one.discord_user_id)} /></div> }))} /></div>}
    </div>
  );
}
