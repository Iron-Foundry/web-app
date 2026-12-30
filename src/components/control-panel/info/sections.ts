import type { PanelSection, SectionType } from "@/api/config";

export const SECTION_LABELS: Record<SectionType, string> = {
  header_image:   "Header Image",
  server_stats:   "Clan Statistics",
  free_text:      "Free Text",
  channel_toc:    "Channel Overview",
  name_changes:   "Recent Name Changes",
  achievements:   "Recent Achievements",
  website_links:  "Website Links",
  personal_bests: "Personal Bests (Rank 1)",
  competitions:   "Competitions",
};

export const SECTION_DESCRIPTIONS: Record<SectionType, string> = {
  header_image:   "Banner image at the top of a message",
  server_stats:   "Member counts, XP, and boss KC",
  free_text:      "Custom markdown text block",
  channel_toc:    "Curated list of server channels",
  name_changes:   "Recent OSRS name changes in the clan",
  achievements:   "Recent drops, levels, and XP milestones",
  website_links:  "Buttons linking to web pages",
  personal_bests: "Rank 1 personal best times",
  competitions:   "Active and upcoming WOM competitions",
};

export const ALL_SECTION_TYPES: SectionType[] = [
  "server_stats",
  "competitions",
  "achievements",
  "personal_bests",
  "name_changes",
  "channel_toc",
  "website_links",
  "free_text",
  "header_image",
];

export function makeDefaultSection(type: SectionType): PanelSection {
  switch (type) {
    case "header_image":   return { type, image_url: "" };
    case "server_stats":   return { type };
    case "free_text":      return { type, content: "" };
    case "channel_toc":    return { type, channels: [] };
    case "name_changes":   return { type, count: 5 };
    case "achievements":   return { type, count: 5 };
    case "website_links":  return { type, links: [] };
    case "personal_bests": return { type, count: 5 };
    case "competitions":   return { type };
  }
}
