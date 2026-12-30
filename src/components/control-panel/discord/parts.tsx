import { configApi, type ActionLogFeatureConfig, type BroadcastFeatureConfig, type DiscordRolesConfig, type JoinRolesFeatureConfig } from "@/api/config";
import { discordApi, type DiscordChannelsResponse, type DiscordRole, type GuildEmoji, type RolePanel, type SelectableRole } from "@/api/discord";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { BotMessage, Emoji, Remove, Setting } from "../SettingsParts";
import type { Savers, Settings } from "../useSettings";
import { EmojiPicker } from "./EmojiPicker";
import { ChannelSelect, RoleSelect } from "./selects";

export interface Discord {
  staff: DiscordRolesConfig; actionLog: ActionLogFeatureConfig; broadcast: BroadcastFeatureConfig; joinRoles: JoinRolesFeatureConfig; panels: RolePanel[];
  roles: DiscordRole[]; channels: DiscordChannelsResponse; emojis: GuildEmoji[]; isUnavailable: boolean;
}
export type Part = { settings: Settings<Discord> };

/** The settings are required. Without the Discord API, the role and channel lists are empty. */
export async function loadDiscord(): Promise<Discord> {
  const [staff, actionLog, broadcast, joinRoles, { panels }] = await Promise.all([configApi.getDiscordRoles(), configApi.getActionLogConfig(), configApi.getBroadcastConfig(), configApi.getJoinRolesConfig(), discordApi.listRolePanels()]);
  const [roles, channels, emojis] = await Promise.allSettled([discordApi.getRoles(), discordApi.getChannels(), discordApi.getEmojis()]);
  return {
    staff, actionLog, broadcast, joinRoles, panels,
    roles: roles.status === "fulfilled" ? roles.value.roles : [],
    channels: channels.status === "fulfilled" ? channels.value : { categories: [], uncategorized: [] },
    emojis: emojis.status === "fulfilled" ? emojis.value.emojis : [],
    isUnavailable: roles.status === "rejected" || channels.status === "rejected",
  };
}

export const DISCORD_SAVERS: Savers<Discord> = {
  staff: configApi.updateDiscordRoles, actionLog: configApi.updateActionLogConfig, broadcast: configApi.updateBroadcastConfig, joinRoles: configApi.updateJoinRolesConfig,
  panels: (panels, stored) => Promise.all(panels.filter((panel) => JSON.stringify(panel) !== JSON.stringify(stored.find((one) => one.panel_id === panel.panel_id))).map(({ panel_id, title, description, max_selectable, roles }) => discordApi.updateRolePanel(panel_id, { title, description, max_selectable, roles }))),
};

export const STAFF: [key: keyof DiscordRolesConfig, label: string][] = [["staff_role_id", "Staff Role"], ["senior_staff_role_id", "Senior Staff Role"], ["owner_role_id", "Owner Role"], ["mentor_role_id", "Mentor Role"]];
const roleName =(id: string, roles: DiscordRole[]): string => (id ? roles.find((role) => role.id === id)?.name ?? id : "None");
export const flip = (ids: string[], id: string): string[] => (ids.includes(id) ? ids.filter((one) => one !== id) : [...ids, id]);
export const RoleName = ({ role }: { role: DiscordRole }): React.ReactElement => <span className="cp-role">{role.color !== 0 && <i style={{ background: `#${role.color.toString(16).padStart(6, "0")}` }} />}{role.name}</span>;

export const ActionLog = ({ settings: { draft, change } }: Part): React.ReactElement => (
  <>
    <Setting label="Forum Channel" hint="Forum channel where bot posts audit log threads."><ChannelSelect value={draft.actionLog.forum_channel_id} channels={draft.channels} filterTypes={[15]} placeholder="Select forum channel" onChange={(id) => change({ actionLog: { ...draft.actionLog, forum_channel_id: id } })} /></Setting>
    <Setting label="Enabled"><Checkbox aria-label="Action Log enabled" checked={draft.actionLog.enabled} onCheckedChange={(is) => change({ actionLog: { ...draft.actionLog, enabled: is === true } })} /></Setting>
  </>
);

const NO_ROLE: SelectableRole = { role_id: "", label: "", description: "", emoji: null };

/** The editor of one role panel: its text, its limit and its roles. */
export function PanelEditor({ settings, panel }: Part & { panel: RolePanel }): React.ReactElement {
  const { draft, change, store } = settings;
  const edit = (next: Partial<RolePanel>): void => change({ panels: draft.panels.map((one) => (one.panel_id === panel.panel_id ? { ...one, ...next } : one)) });
  const editRole = (at: number, next: Partial<SelectableRole>): void => edit({ roles: panel.roles.map((role, i) => (i === at ? { ...role, ...next } : role)) });
  async function remove(): Promise<void> {
    if (!confirm(`Delete panel "${panel.title}"? The Discord message will become orphaned.`)) return;
    await discordApi.deleteRolePanel(panel.panel_id);
    store("panels", (panels) => panels.filter((one) => one.panel_id !== panel.panel_id));
  }
  return (
    <div className="cp-stack">
      <Setting label="Title"><Input aria-label="Title" value={panel.title} onChange={(event) => edit({ title: event.target.value })} /></Setting>
      <Setting label="Description"><Textarea aria-label="Description" value={panel.description} placeholder="Optional embed description" onChange={(event) => edit({ description: event.target.value })} /></Setting>
      <Setting label="Max selectable"><Input type="number" min={1} max={25} aria-label="Max selectable" className="cp-num is-short" placeholder="No limit" value={panel.max_selectable ?? ""} onChange={(event) => edit({ max_selectable: event.target.value ? parseInt(event.target.value, 10) : null })} /></Setting>
      <ul className="cp-picks">
        {panel.roles.map((role, i) => (
          <li key={i}>
            <EmojiPicker value={role.emoji} guildEmojis={draft.emojis} onChange={(emoji) => editRole(i, { emoji })} />
            <RoleSelect value={role.role_id} roles={draft.roles} placeholder="Select role" onChange={(role_id) => editRole(i, { role_id })} />
            <Remove label={`Remove ${role.label || "role"}`} onClick={() => edit({ roles: panel.roles.filter((_, at) => at !== i) })} />
            <Input aria-label="Label" placeholder="Label" value={role.label} onChange={(event) => editRole(i, { label: event.target.value })} />
            <Input aria-label="Short description" placeholder="Short description" value={role.description} onChange={(event) => editRole(i, { description: event.target.value })} />
          </li>
        ))}
      </ul>
      {panel.roles.length === 0 && <p>No roles configured.</p>}
      <div className="cp-acts"><Button variant="outline" size="sm" disabled={panel.roles.length >= 25} onClick={() => edit({ roles: [...panel.roles, NO_ROLE] })}>Add role</Button><Button variant="outline" size="sm" className="text-destructive" onClick={() => void remove()}>Delete panel</Button></div>
      <p>After saving, run <code>/rolepanel refresh {panel.panel_id}</code> in Discord to sync the embed.</p>
    </div>
  );
}

/** The message of a role panel, as the bot builds it. */
export const PanelMessage = ({ panel, roles }: { panel: RolePanel; roles: DiscordRole[] }): React.ReactElement => (
  <div>
    <BotMessage accent="#5865f2">
      <h4>{panel.title}</h4>
      {panel.description && <p>{panel.description}</p>}
      {panel.roles.length > 0 && <><h5>Available Roles</h5><ul>{panel.roles.map((role, i) => <li key={i}><Emoji value={role.emoji} /> <mark>@{roleName(role.role_id, roles)}</mark>{role.description && ` - ${role.description}`}</li>)}</ul></>}
    </BotMessage>
    <p className="cp-keys"><span>Manage My Roles</span><span data-red="">Clear All Roles</span></p>
  </div>
);
