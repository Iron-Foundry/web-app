import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { registerPage } from "@/lib/permissions";
import { Num, Remove, SettingsBar } from "../SettingsParts";
import { useSettings } from "../useSettings";
import { byRole, editsOf, Gem, loadRanks, RANK_SAVERS, RankInput, RoleField, RoleTitle, type Part } from "./parts";

registerPage({
  id: "staff.rank-mappings",
  label: "Rank Mappings",
  description: "Map in-game ranks to Discord roles.",
});

/** One table of mappings, and beside it each role with its ranks. */
function Table({ settings }: Part): React.ReactElement {
  const { draft: { mappings, roles } } = settings;
  const { edit, add, remove } = editsOf(settings);
  return (
    <div className="cp-beside">
      <div className="cp-stack">
        <div className="cp-table is-ranks"><table>
          <thead><tr><th scope="col">In-game rank</th><th scope="col">Discord role</th><th scope="col">Label</th><th scope="col">Order</th><td /></tr></thead>
          <tbody>{mappings.map((one, i) => (
            <tr key={i}>
              <td><div className="cp-rank"><Gem rank={one.clan_rank} /><RankInput value={one.clan_rank} onChange={(clan_rank) => edit(one, { clan_rank })} /></div></td>
              <td><RoleField id={one.discord_role_id} roles={roles} onChange={(discord_role_id) => edit(one, { discord_role_id })} /></td>
              <td><Input aria-label="Label" placeholder="e.g. Foundry Mentors" value={one.label} onChange={(event) => edit(one, { label: event.target.value })} /></td>
              <td><Num label={`Order of ${one.clan_rank}`} value={one.order} onChange={(order) => edit(one, { order })} /></td>
              <td><Remove label={`Remove ${one.clan_rank || "mapping"}`} onClick={() => remove(one)} /></td>
            </tr>
          ))}</tbody>
        </table></div>
        {mappings.length === 0 && <p>No mappings defined.</p>}
        <Button variant="outline" size="sm" onClick={add}>Add mapping</Button>
      </div>
      <section><h2 className="font-rs-bold">Roles</h2><ul className="cp-pairs">{byRole(mappings).map(([id, ranks]) => <li key={id}><RoleTitle id={id} roles={roles} /><span>{ranks.map((one) => one.clan_rank).filter(Boolean).join(", ") || "-"}</span></li>)}</ul></section>
    </div>
  );
}

export function RankMappingsPage(): React.ReactElement {
  const { settings, error } = useSettings(loadRanks, RANK_SAVERS);
  return (
    <div className="cp-new">
      <div className="cp-head"><div><h1>Rank Mappings</h1><p>Link in-game clan ranks to Discord roles.</p></div></div>
      {error && <p className="text-destructive">Failed to load rank mappings.</p>}
      {!settings && !error && <p>Loading...</p>}
      {settings && <><Table settings={settings} /><SettingsBar settings={settings} /></>}
    </div>
  );
}
