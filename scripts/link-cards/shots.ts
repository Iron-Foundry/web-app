/** What each baked loop shows. The names are the loop names of `src/embed/loops.ts`. */
import { itemModelUrl } from "@/api/osrsAssets";
import type { LeaderboardModels } from "@/api/reference";
import type { ArenaCast } from "@/components/leaderboards/stage/arenaCast";
import { SAME_BOSS } from "@/embed/bosses";
import { bossArt } from "@/lib/leaderboards/bossArt";
import { BOSS_FIGURE, NAMED_MODEL } from "@/lib/leaderboards/bossData";
import { casketOf } from "@/lib/leaderboards/clues";
import type { LakeCast } from "./lake";

/** The box of the scene on a card of 1200 x 630. */
interface View { width: number; height: number; x: number; y: number }

export type Shot = { view: View; isDark?: boolean } & (
  | { scene: "lake"; lake: LakeCast }
  | { scene: "arena"; cast: ArenaCast }
  | { scene: "mountain" }
);

const BESIDE_TEXT: View = { width: 700, height: 630, x: 495, y: 0 };
const LAKE: View = { width: 900, height: 900, x: 345, y: -23 };
const WHOLE_CARD: View = { width: 940, height: 940, x: 130, y: -42 };
const SHORE = ["sapphire", "emerald", "ruby", "zenyte", "onyx", "dragonstone", "diamond"];
const IRONMAN_HELM = 12810;
const COLLECTION_LOG = 22711;
const BOSS_TALL = 10;
/** Bosses whose idle animation reaches past the top of the card at full size. */
const LOWER_BOSS: Record<string, number> = { kreearra: 2.7, chaos_elemental: 1.4 };

const itemShot = (id: number): Shot => ({ scene: "lake", view: LAKE, lake: { one: { model: itemModelUrl(id), tall: 1.9, rock: 0.5, turn: -0.35 } } });

function podiumShot(subject: ArenaCast["subject"], gear: string): Shot {
  const platform = { name: "", crew: [{ model: gear, stone: false }] };
  return { scene: "arena", view: BESIDE_TEXT, cast: { title: "", subject, platforms: [platform, platform, platform] } };
}

function bossShots(models: LeaderboardModels): Record<string, Shot> {
  const metrics = [...new Set([...Object.keys(BOSS_FIGURE), ...Object.keys(NAMED_MODEL)])].filter((metric) => (SAME_BOSS[metric] ?? metric) === metric);
  return Object.fromEntries(metrics.flatMap((metric) => {
    const { model, floor } = bossArt(metric, models);
    return model ? [[`boss-${metric}`, podiumShot({ model, floor, height: LOWER_BOSS[metric] ?? BOSS_TALL }, models.gear.sapphire!)]] : [];
  }));
}

export function loopShots(models: LeaderboardModels): Record<string, Shot> {
  return {
    home: { scene: "lake", view: LAKE, lake: { row: SHORE.map((gem) => models.gear[gem]!) } },
    lake: { scene: "lake", view: LAKE, lake: {} },
    rules: { scene: "lake", view: WHOLE_CARD, isDark: true, lake: {} },
    guide: itemShot(IRONMAN_HELM),
    "collection-logs": itemShot(COLLECTION_LOG),
    cluescrolls: itemShot(casketOf("clue_scrolls_master")!),
    ranking: { scene: "mountain", view: BESIDE_TEXT },
    podium: podiumShot(null, models.gear.sapphire!),
    ...Object.fromEntries(SHORE.map((gem) => [`player-${gem}`, { scene: "lake", view: LAKE, lake: { one: { model: models.gear[gem]!, tall: 2.2, rock: 0.4 } } }])),
    ...bossShots(models),
  };
}
