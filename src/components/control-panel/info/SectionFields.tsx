import { ChevronDown, ChevronUp, X } from "lucide-react";
import type { PanelSection, SectionType } from "@/api/config";
import type { DiscordChannelsResponse } from "@/api/discord";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { channelLabel } from "@/lib/discordChannels";
import { ChannelSelect } from "../discord/selects";
import { Num, Setting } from "../SettingsParts";
import type { MessageEdits, Part } from "./messages";
import { ALL_SECTION_TYPES, SECTION_DESCRIPTIONS, SECTION_LABELS } from "./sections";

export function Refresh({ settings: { draft: { panel }, change } }: Part): React.ReactElement {
  return <Setting label="Refresh interval" hint="minutes (0 = manual only)"><div className="is-short"><Num label="Refresh interval in minutes" value={panel.refresh_interval_minutes} onChange={(value) => change({ panel: { ...panel, refresh_interval_minutes: Math.max(0, Math.round(value)) } })} /></div></Setting>;
}

/** Move up, move down and remove, for one section. */
export function SectionActs({ at, count, edits, name }: { at: number; count: number; edits: MessageEdits; name: string }): React.ReactElement {
  return (
    <span className="cp-moves">
      <button type="button" className="cp-remove" aria-label={`Move ${name} up`} disabled={at === 0} onClick={() => edits.move(at, -1)}><ChevronUp aria-hidden="true" /></button>
      <button type="button" className="cp-remove" aria-label={`Move ${name} down`} disabled={at === count - 1} onClick={() => edits.move(at, 1)}><ChevronDown aria-hidden="true" /></button>
      <button type="button" className="cp-remove" aria-label={`Remove ${name}`} onClick={() => edits.removeSection(at)}><X aria-hidden="true" /></button>
    </span>
  );
}

const MAX_LINKS = 5;

/** The fields of one section. Two kinds have none. */
export function SectionFields({ section, channels, onChange }: { section: PanelSection; channels: DiscordChannelsResponse; onChange: (section: PanelSection) => void }): React.ReactElement {
  switch (section.type) {
    case "server_stats":
    case "competitions": return <p>Auto - no config needed.</p>;
    case "header_image": return <Input aria-label="Image URL" placeholder="https://..." value={section.image_url} onChange={(event) => onChange({ ...section, image_url: event.target.value })} />;
    case "free_text": return <Textarea aria-label="Text" rows={5} placeholder="Supports Discord markdown..." value={section.content} onChange={(event) => onChange({ ...section, content: event.target.value })} />;
    case "channel_toc": return (
      <div className="cp-stack">
        <ul className="cp-links">{section.channels.map((one, i) => <li key={one.channel_id}><span>{channelLabel(one.channel_id, channels)}</span><Input aria-label={`Description of ${channelLabel(one.channel_id, channels)}`} placeholder="Description (optional)" value={one.description} onChange={(event) => onChange({ ...section, channels: section.channels.map((old, j) => (j === i ? { ...old, description: event.target.value } : old)) })} /><button type="button" className="cp-remove" aria-label={`Remove ${channelLabel(one.channel_id, channels)}`} onClick={() => onChange({ ...section, channels: section.channels.filter((_, j) => j !== i) })}><X aria-hidden="true" /></button></li>)}</ul>
        <ChannelSelect key={section.channels.length} value="" channels={channels} placeholder="Add channel..." onChange={(id) => { if (id && !section.channels.some((one) => one.channel_id === id)) onChange({ ...section, channels: [...section.channels, { channel_id: id, description: "", emoji: "" }] }); }} />
      </div>
    );
    case "website_links": {
      const edit = (at: number, next: object): void => onChange({ ...section, links: section.links.map((old, j) => (j === at ? { ...old, ...next } : old)) });
      return (
        <div className="cp-stack">
          <ul className="cp-links">{section.links.map((one, i) => <li key={i}><Input aria-label="Label" placeholder="Label" value={one.label} onChange={(event) => edit(i, { label: event.target.value })} /><Input aria-label={`URL of ${one.label || "the link"}`} placeholder="https://..." value={one.url} onChange={(event) => edit(i, { url: event.target.value })} /><button type="button" className="cp-remove" aria-label={`Remove ${one.label || "link"}`} onClick={() => onChange({ ...section, links: section.links.filter((_, j) => j !== i) })}><X aria-hidden="true" /></button></li>)}</ul>
          {section.links.length < MAX_LINKS && <Button variant="outline" size="sm" onClick={() => onChange({ ...section, links: [...section.links, { label: "", url: "" }] })}>Add Link</Button>}
        </div>
      );
    }
    default: {
      const max = section.type === "achievements" ? 50 : 20;
      return <div className="cp-count"><Num label="Count" value={section.count} onChange={(count) => onChange({ ...section, count: Math.min(max, Math.max(1, Math.round(count))) })} /><span>entries to show (max {max})</span></div>;
    }
  }
}

/** All kinds of section with what each one shows. */
export const SectionKinds = ({ pick, isDisabled }: { pick: (type: SectionType) => void; isDisabled?: boolean }): React.ReactElement => (
  <ul className="cp-kinds">{ALL_SECTION_TYPES.map((type) => <li key={type}><button type="button" disabled={isDisabled} onClick={() => pick(type)}><b>{SECTION_LABELS[type]}</b><span>{SECTION_DESCRIPTIONS[type]}</span></button></li>)}</ul>
);
