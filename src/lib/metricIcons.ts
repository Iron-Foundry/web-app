import { itemImageUrl, spriteImageUrl } from "@/api/osrsAssets";
import { skillSpriteUrl } from "@/lib/skillSprites";

/** The 25 x 25 icons of the game's own hiscores, by metric. */
const SPRITES: Record<string, number> = {
  overall: 222, ehp: 222, ehb: 168,
  clue_scrolls_all: 5853, bounty_hunter_hunter: 5854, bounty_hunter_rogue: 5855, last_man_standing: 5856, soul_wars_zeal: 5858,
  pvp_arena: 5859, guardians_of_the_rift: 5860, colosseum_glory: 5862, collections_logged: 6390,
  mimic: 4260, obor: 4261, bryophyta: 4262, giant_mole: 4263, grotesque_guardians: 4264, tempoross: 4265, wintertodt: 4266,
  barrows_chests: 4267, sarachnis: 4269, kalphite_queen: 4270, hespori: 4271, skotizo: 4272, zalcano: 4273, king_black_dragon: 4274,
  kraken: 4275, abyssal_sire: 4276, thermonuclear_smoke_devil: 4277, the_gauntlet: 4278, zulrah: 4279, cerberus: 4280, vorkath: 4281,
  general_graardor: 4282, kril_tsutsaroth: 4283, commander_zilyana: 4284, kreearra: 4285, nightmare: 4286, phosanis_nightmare: 4286,
  corporeal_beast: 4287, chambers_of_xeric: 4288, alchemical_hydra: 4289, theatre_of_blood: 4290, theatre_of_blood_hard_mode: 4290,
  nex: 4291, dagannoth_supreme: 4292, dagannoth_rex: 4293, dagannoth_prime: 4294, the_corrupted_gauntlet: 4295,
  chambers_of_xeric_challenge_mode: 4296, tombs_of_amascut: 4297, tombs_of_amascut_expert: 4298, phantom_muspah: 4299,
  chaos_elemental: 5621, artio: 5622, callisto: 5622, calvarion: 5623, vetion: 5623, spindel: 5624, venenatis: 5624, chaos_fanatic: 5625,
  crazy_archaeologist: 5626, deranged_archaeologist: 5627, scorpia: 5628, tztok_jad: 5629, tzkal_zuk: 5630, the_whisperer: 5631,
  duke_sucellus: 5632, the_leviathan: 5633, vardorvis: 5634, scurrius: 5635, sol_heredit: 5636, lunar_chests: 5637, araxxor: 5638,
  amoxliatl: 5639, the_hueycoatl: 5640, the_royal_titans: 6345, yama: 6346, doom_of_mokhaiotl: 6347, shellbane_gryphon: 6349,
  brutus: 6352, maggot_king: 8358, mad_angel: 8359,
};

/** The hiscores have no icon for a clue tier, so a tier shows its reward casket. */
const CASKETS: Record<string, number> = {
  clue_scrolls_beginner: 23245, clue_scrolls_easy: 20546, clue_scrolls_medium: 20545, clue_scrolls_hard: 20544, clue_scrolls_elite: 20543, clue_scrolls_master: 19836,
};

/** The small icon of a metric, or an empty string for a metric with none. */
export function metricIconUrl(metric: string): string {
  const sprite = SPRITES[metric];
  if (sprite) return spriteImageUrl(sprite, 0);
  const casket = CASKETS[metric];
  return casket ? itemImageUrl(casket) : skillSpriteUrl(metric);
}
