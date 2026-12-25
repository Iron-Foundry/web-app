import { useState } from "react";
import { AreaHead, AreaNote } from "@/components/members/AreaHead";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { usePermissions } from "@/context/PermissionsContext";
import { useStaffCall } from "@/hooks/useStaffCall";
import { DISCORD_ROLE_ORDER, getDisplayRank, highestRoleDisplay } from "@/lib/ranks";
import type { PagePermissionConfig } from "@/types/permissions";
import { MemberSheet } from "./MemberSheet";
import type { MemberRow } from "./portalTypes";
import { Reader } from "./Reader";
import type { BriefEntry } from "./sortEntries";

const HANS = { npc: 3105, idle: 808, tall: 1.95, name: "Hans" };

interface Line {
  id: string;
  name: string;
  discord: string;
  rank: string;
  role: string;
  /** The highest role that may change something on a staff page. */
  perms: string;
  /** What the search also reads: the Discord ids and the names of the roles. */
  ids: string;
}

function strongRoles(roles: string[], pages: Record<string, PagePermissionConfig>, bypass: string[]): string[] {
  return roles.filter((role) => bypass.includes(role) || Object.values(pages).some((page) => (["create", "edit", "delete"] as const).some((act) => page[act].includes(role))));
}

const orderOf = (rank: string): number => (DISCORD_ROLE_ORDER as readonly string[]).indexOf(rank);
const entryOf = ({ id, name, discord, rank, role, perms }: Line): BriefEntry => ({
  id, group: rank, title: name, brief: [perms, role].find((one) => one && one !== rank) ?? "",
  meta: <><span>{discord}</span>{role && role !== rank && <span>{role}</span>}{perms && perms !== role && <span>{perms}</span>}</>,
});

/** All registered accounts with a search over names, ids, ranks and roles. */
export function Members(): React.ReactElement {
  const { user } = useAuth();
  const { pagePermissions, adminBypassRoles } = usePermissions();
  const [members, change] = useStaffCall<MemberRow[]>("/staff/members?limit=1000");
  const [text, setText] = useState("");
  const labels = user?.role_labels ?? {};
  const lines = (Array.isArray(members) ? members : []).map((one): Line => ({
    id: one.discord_user_id, name: one.rsn ?? one.discord_username, discord: one.discord_username, rank: getDisplayRank(one.clan_rank) ?? "", role: highestRoleDisplay(one.discord_roles, labels) ?? "",
    perms: highestRoleDisplay(strongRoles(one.discord_roles, pagePermissions, adminBypassRoles), labels) ?? "", ids: [one.discord_user_id, one.clan_rank ?? "", ...one.discord_roles.map((role) => labels[role] ?? role)].join(" "),
  })).sort((a, b) => a.name.localeCompare(b.name));
  const wanted = text.trim().toLowerCase();
  const found = lines.filter((line) => !wanted || Object.values(line).some((part) => part.toLowerCase().includes(wanted)));
  const ranks = [...new Set(found.map(({ rank }) => rank))].sort((a, b) => orderOf(b) - orderOf(a)).map((rank) => ({ value: rank, label: rank || "-" }));
  const sheet = (id: string): React.ReactElement => <MemberSheet key={id} id={id} onRsn={(saved, rsn) => change((all) => all.map((one) => (one.discord_user_id === saved ? { ...one, rsn } : one)))} />;
  return (
    <div className="ar sf">
      <AreaHead title="Member List" lede={Array.isArray(members) ? `${members.length} registered accounts` : null} figure={HANS} />
      <Input className="sf-search" aria-label="Search the members" placeholder="Search RSN, username, rank, role..." value={text} onChange={(e) => setText(e.target.value)} />
      {members === "loading" && <AreaNote>Loading...</AreaNote>}
      {members === "failed" && <AreaNote>The list could not be loaded. Try again later.</AreaNote>}
      {Array.isArray(members) && !found.length && <AreaNote>No members found.</AreaNote>}
      {found.length > 0 && <Reader entries={found.map(entryOf)} heads={["RSN", "Role", "Rank"]} groups={ranks} whole={sheet} />}
    </div>
  );
}
