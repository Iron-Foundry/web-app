import type { PanelMessage, PanelSection } from "@/api/config";
import type { DiscordChannelsResponse } from "@/api/discord";
import { MarkdownRenderer } from "@/components/content/MarkdownRenderer";
import { channelLabel } from "@/lib/discordChannels";
import { SECTION_LABELS } from "./sections";

/* Made-up clan data. The bot fills these sections with live data at each refresh. */
const STATS = [["Members: 431", "Ranked: 288"], ["Total XP: 118,204,551,190", "Total EHB: 214,870"], ["CoX: 41,220", "ToB: 18,904", "ToA: 36,115"], ["GP Looted: 902,114,300,000", "Clog Items: 187,402"]];
const LINES: Record<"achievements" | "name_changes" | "personal_bests", { title: string; lines: string[] }> = {
  achievements: { title: "Recent Achievements", lines: ["💰 Quartz Ox - Nihil horn (Nex) (188,000,000 gp) 2 hours ago", "⚔️ Mossy Pick - Slayer (lv 99) 5 hours ago", "📊 Tin Kettle - Fishing (50,000,000 xp) 9 hours ago", "💰 Copper Fern - Baby mole (Giant Mole) 14 hours ago", "⚔️ Old Cinder - Sailing (lv 90) a day ago", "💰 Slate Heron - Dragon claws (Chambers of Xeric) (62,400,000 gp) 2 days ago"] },
  name_changes: { title: "Recent Name Changes", lines: ["Iron Fernn -> Copper Fern 3 days ago", "Kettle Bo -> Tin Kettle 6 days ago", "Cinderss -> Old Cinder 8 days ago", "Pick Moss -> Mossy Pick 12 days ago", "Heron 77 -> Slate Heron 20 days ago"] },
  personal_bests: { title: "Rank 1 Personal Bests", lines: ["🥇 Quartz Ox - Zulrah (0:48) 4 days ago", "🥇 Mossy Pick - Vorkath (0:57) 6 days ago", "🥇 Tin Kettle - Theatre of Blood - 4 players (14:52) 9 days ago", "🥇 Slate Heron - The Corrupted Gauntlet (4:36) 11 days ago", "🥇 Old Cinder - Fight Caves (25:12) 30 days ago"] },
};

/** What the bot writes for one section, or null when it leaves the section out. */
function posted(section: PanelSection, channels: DiscordChannelsResponse): React.ReactElement | null {
  switch (section.type) {
    case "header_image": return section.image_url ? <img src={section.image_url} alt="Header" /> : null;
    case "free_text": return section.content.trim() ? <MarkdownRenderer body={section.content} /> : null;
    case "server_stats": return <><h4>Clan Statistics</h4>{STATS.map((row) => <p key={row[0]}>{row.join("  |  ")}</p>)}</>;
    case "competitions": return <><h4>Competitions</h4><p>🟢 Winter Frenzy 2026 · Chambers Of Xeric · ends in 1d 7h</p><p>🔵 CoX Raid of The Month · Chambers Of Xeric · starts in 6d 9h</p></>;
    case "channel_toc": return section.channels.length ? <><h4>Channels</h4>{section.channels.map((one) => <p key={one.channel_id}><mark>{channelLabel(one.channel_id, channels)}</mark>{one.description && ` - ${one.description}`}</p>)}</> : null;
    case "website_links": return <><h4>Links &amp; Info</h4>{section.links.length === 0 && <p><i>No links configured.</i></p>}</>;
    default: { const { title, lines } = LINES[section.type]; return <><h4>{title}</h4>{lines.slice(0, section.count).map((line) => <p key={line}>{line}</p>)}</>; }
  }
}

const buttonsOf = (section: PanelSection): string[] => (section.type === "website_links" ? section.links.map((one) => one.label || "Label") : section.type === "competitions" ? ["🟢 Winter Frenzy 2026", "🔵 CoX Raid of The Month"] : []);

interface Props { message: PanelMessage; channels: DiscordChannelsResponse; pick: (at: number) => void }

/** One message as the bot posts it: the sections in one box, their buttons under it. A pressed section opens its settings. */
export function PostedMessage({ message: { sections }, channels, pick }: Props): React.ReactElement {
  const buttons = sections.flatMap(buttonsOf);
  return (
    <div className="cp-message">
      <p><b>Iron Foundry</b> <span>App</span></p>
      <div className="cp-posted">
        {sections.length === 0 && <p>No sections yet.</p>}
        {sections.map((section, i) => <button key={i} type="button" aria-label={`Edit ${SECTION_LABELS[section.type]}`} onClick={() => pick(i)}>{posted(section, channels) ?? <small>{SECTION_LABELS[section.type]} is empty. The bot leaves it out.</small>}</button>)}
      </div>
      {buttons.length > 0 && <p className="cp-linkkeys">{buttons.map((label, i) => <span key={i}>{label}</span>)}</p>}
    </div>
  );
}
