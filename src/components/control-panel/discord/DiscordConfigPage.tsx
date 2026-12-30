import { useState } from "react";
import { Check } from "lucide-react";
import { channelLabel } from "@/lib/discordChannels";
import { registerPage } from "@/lib/permissions";
import { SettingsBar } from "../SettingsParts";
import { useSettings } from "../useSettings";
import { ActionLog, DISCORD_SAVERS, flip, loadDiscord, PanelEditor, PanelMessage, RoleName, STAFF, type Part } from "./parts";

registerPage({
  id: "staff.discord-config",
  label: "Discord Config",
  description: "Configure staff role IDs and feature channel/role assignments.",
});

interface Use { label: string; has: (id: string) => boolean; set: (id: string) => void }

/** One table of the server's roles: what the bot uses each role for. A use with one role moves its mark. */
function RoleUses({ settings: { draft, change } }: Part): React.ReactElement {
  const uses: Use[] = [
    ...STAFF.map(([key, label]): Use => ({ label: label.replace(" Role", ""), has: (id) => draft.staff[key] === id, set: (id) => change({ staff: { ...draft.staff, [key]: draft.staff[key] === id ? "" : id } }) })),
    { label: "Broadcast", has: (id) => draft.broadcast.role_id === id, set: (id) => change({ broadcast: { role_id: draft.broadcast.role_id === id ? "" : id } }) },
    { label: "On join", has: (id) => draft.joinRoles.role_ids.includes(id), set: (id) => change({ joinRoles: { role_ids: flip(draft.joinRoles.role_ids, id) } }) },
  ];
  return (
    <div className="cp-table is-uses"><table>
      <thead><tr><th scope="col">Discord role</th>{uses.map(({ label }) => <th key={label} scope="col">{label}</th>)}</tr></thead>
      <tbody>{draft.roles.map((role) => <tr key={role.id}><th scope="row"><RoleName role={role} /></th>{uses.map(({ label, has, set }) => <td key={label}><button type="button" className="cp-grant" aria-pressed={has(role.id)} aria-label={`${role.name}: ${label}`} onClick={() => set(role.id)}>{has(role.id) ? <Check aria-hidden="true" /> : "-"}</button></td>)}</tr>)}</tbody>
    </table></div>
  );
}

/** Each role panel as a word, and the open one beside its Discord message. */
function RolePanels({ settings }: Part): React.ReactElement {
  const { draft } = settings;
  const [open, setOpen] = useState(draft.panels[0]?.panel_id);
  const panel = draft.panels.find((one) => one.panel_id === open) ?? draft.panels[0];
  return (
    <section className="cp-fold"><h2 className="font-rs-bold">Role Panels</h2><p>To create a new role panel, use <code>/rolepanel create</code> in Discord.</p>
      <div className="cp-words">{draft.panels.map((one) => <button key={one.panel_id} type="button" aria-pressed={one === panel} onClick={() => setOpen(one.panel_id)}>{one.title || "(untitled)"}</button>)}</div>
      {panel && <div className="cp-beside"><PanelEditor key={panel.panel_id} settings={settings} panel={panel} /><div><p>In {channelLabel(panel.channel_id, draft.channels)}</p><PanelMessage panel={panel} roles={draft.roles} /></div></div>}
    </section>
  );
}

export function DiscordConfigPage(): React.ReactElement {
  const { settings, error } = useSettings(loadDiscord, DISCORD_SAVERS);
  return (
    <div className="cp-new">
      <div className="cp-head"><div><h1>Discord Config</h1></div></div>
      {error && <p className="text-destructive">Failed to load config: {error}</p>}
      {!settings && !error && <p>Loading...</p>}
      {settings?.draft.isUnavailable && <p className="text-destructive">Discord API unavailable - role and channel dropdowns are empty. Check that DISCORD_TOKEN and GUILD_ID are configured in the API.</p>}
      {settings && (
        <>
          <section className="cp-section"><h2 className="font-rs-bold">Roles</h2><p>The bot checks the four staff roles for command access, pings the Broadcast role, and gives the On join roles to a new member.</p><RoleUses settings={settings} /></section>
          <section className="cp-section"><h2 className="font-rs-bold">Action Log</h2><ActionLog settings={settings} /></section>
          <RolePanels settings={settings} />
          <SettingsBar settings={settings} />
        </>
      )}
    </div>
  );
}
