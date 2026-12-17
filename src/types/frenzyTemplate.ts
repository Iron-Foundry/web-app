export interface FrenzyItem {
  name: string;
  points: number;
  required: number;
  duplicate_required: number;
  icon_url: string | null;
  drop_denom: number | null;
  kph: number | null;
  /** OSRSClans source key of the picked loot rate row, e.g. "Vorkath#Post-quest". */
  rate_source?: string | null;
  /** OSRSClans killRateSource of the picked row: wom, droptracker, clue_scroll, item_drop, superior, fixed. */
  kill_rate_source?: string | null;
  /** OSRSClans category of the picked row; "raid" means kph counts raids, not kills. */
  rate_category?: string | null;
}

export interface FrenzySource {
  name: string;
  hovertext: string;
  icon_url: string;
  items: FrenzyItem[];
  /** More names the game sends for this card's drops, such as `Artio` on a Callisto card. */
  game_sources?: string[];
  /** Scales the card's item points above the base from the cap; 1 when unset. The drop and kill rates stay as they are. */
  multiplier?: number;
}

export interface FrenzyTierData {
  sources: FrenzySource[];
  /** The tier's place on the board, 0 first. The stored key order is not kept. */
  order?: number;
  /** Scales the tier's item points above the base from the cap; 1 when unset. */
  multiplier?: number;
  /** The OSRSClans sprite the board's section rail shows beside the tier. */
  icon_url?: string;
}

/** The board sections that are not tiers, each with an optional rail sprite. */
export type BoardSection = "Activities" | "Milestones" | "Multipliers" | "Charts";
export const BOARD_SECTIONS: BoardSection[] = ["Activities", "Milestones", "Multipliers", "Charts"];
export type SectionIcons = Partial<Record<BoardSection, string>>;

/** An activity or a milestone: four cumulative thresholds, each with its own points. */
export interface FrenzyTierEntry {
  name: string;
  tier1: number;
  tier2: number;
  tier3: number;
  tier4: number;
  tier1_points: number;
  tier2_points: number;
  tier3_points: number;
  tier4_points: number;
  multiplier: number;
  unit: string;
  req_factor: number;
}

export type FrenzyActivity = FrenzyTierEntry;
export type FrenzyMilestone = FrenzyTierEntry;

export interface FrenzyMultiplier {
  name: string;
  description: string;
  affects: string[];
  factor: number;
  requirement: string[];
}

export interface FrenzyTemplate {
  id: number;
  name: string;
  description: string | null;
  /** Points per efficient hour; the editor fills tier points from it. */
  points_per_ehb: number | null;
  tiers: Record<string, FrenzyTierData>;
  activities: FrenzyActivity[];
  milestones: Record<string, FrenzyMilestone[]>;
  multipliers: FrenzyMultiplier[];
  section_icons: SectionIcons;
  version_number: number;
  created_at: string;
  updated_at: string;
}

export interface FrenzyTemplateSummary {
  id: number;
  name: string;
  description: string | null;
  version_number: number;
  created_at: string;
  updated_at: string;
}

export type FrenzyTemplateUpdate = Omit<FrenzyTemplate, "id" | "version_number" | "created_at" | "updated_at">;

export interface FrenzyVersionEditor {
  discord_user_id: number;
  discord_username: string;
  rsn: string | null;
  avatar: string | null;
}

export interface FrenzyVersionSummary {
  id: number;
  version_number: number;
  created_at: string;
  edited_by: FrenzyVersionEditor | null;
}

export interface FrenzyVersionDetail extends FrenzyVersionSummary {
  tiers: Record<string, FrenzyTierData>;
  activities: FrenzyActivity[];
  milestones: Record<string, FrenzyMilestone[]>;
  multipliers: FrenzyMultiplier[];
  section_icons: SectionIcons;
}
