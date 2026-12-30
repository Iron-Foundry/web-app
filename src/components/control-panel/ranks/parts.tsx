import { apiFetch } from "@/api/client";
import { discordApi, type DiscordRole } from "@/api/discord";
import { Input } from "@/components/ui/input";
import { GEM_ICON } from "@/lib/rankGems";
import { getDisplayRank } from "@/lib/ranks";
import { RoleName } from "../discord/parts";
import { RoleSelect } from "../discord/selects";
import type { Savers, Settings } from "../useSettings";

export interface Mapping { clan_rank: string; discord_role_id: string; label: string; order: number }
export interface Ranks { mappings: Mapping[]; roles: DiscordRole[] }
export type Part = { settings: Settings<Ranks> };

/** Without the Discord API the role list is empty, and a role is its ID. */
export async function loadRanks(): Promise<Ranks> {
  const [{ mappings }, roles] = await Promise.all([
    apiFetch<{ mappings: Partial<Mapping>[] }>("/config/rank-mappings"),
    discordApi.getRoles().then((answer) => answer.roles, () => [] as DiscordRole[]),
  ]);
  return { roles, mappings: mappings.map((one) => ({ clan_rank: one.clan_rank ?? "", discord_role_id: one.discord_role_id ?? "", label: one.label ?? "", order: one.order ?? 0 })) };
}

export const RANK_SAVERS: Savers<Ranks> = {
  mappings: (mappings) => apiFetch("/config/rank-mappings", { method: "PUT", body: JSON.stringify({ mappings }) }),
};

export interface MappingEdits {
  edit: (mapping: Mapping, next: Partial<Mapping>) => void;
  add: () => void;
  remove: (mapping: Mapping) => void;
}

export const editsOf = ({ draft: { mappings }, change }: Settings<Ranks>): MappingEdits => ({
  edit: (mapping, next) => change({ mappings: mappings.map((one) => (one === mapping ? { ...one, ...next } : one)) }),
  add: () => change({ mappings: [...mappings, { clan_rank: "", discord_role_id: "", label: "", order: 0 }] }),
  remove: (mapping) => change({ mappings: mappings.filter((one) => one !== mapping) }),
});

/** The mappings under their Discord role, in the order of the list. */
export const byRole = (mappings: Mapping[]): [roleId: string, ranks: Mapping[]][] => [...Map.groupBy(mappings, (one) => one.discord_role_id)];

/** The gem of an in-game rank. A rank that is no gem keeps the space. */
export function Gem({ rank }: { rank: string }): React.ReactElement {
  const name = getDisplayRank(rank);
  const gem = name ? GEM_ICON[name] : undefined;
  return gem ? <img className="cp-gem" src={gem} alt={`${name} gem`} /> : <span className="cp-gem" />;
}

/** A Discord role by its name. A role the server no longer has, or a server that does not answer, leaves an ID field. */
export function RoleField({ id, roles, onChange }: { id: string; roles: DiscordRole[]; onChange: (id: string) => void }): React.ReactElement {
  const isKnown = roles.length > 0 && (!id || roles.some((role) => role.id === id));
  return isKnown ? <RoleSelect value={id} roles={roles} placeholder="Select role" onChange={onChange} /> : <Input aria-label="Discord Role ID" placeholder="e.g. 123456789" value={id} onChange={(event) => onChange(event.target.value)} />;
}

export function RoleTitle({ id, roles }: { id: string; roles: DiscordRole[] }): React.ReactElement {
  const role = roles.find((one) => one.id === id);
  return role ? <RoleName role={role} /> : <span>{id || "No Discord role"}</span>;
}

export const RankInput = ({ value, onChange }: { value: string; onChange: (value: string) => void }): React.ReactElement => <Input aria-label="In-game rank" placeholder="e.g. lieutenant" value={value} onChange={(event) => onChange(event.target.value)} />;
