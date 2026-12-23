/** What the leaderboards know of each boss metric. Data only. */

interface BossFigure {
  npc: number;
  /** The idle animation. A boss without one takes its model from `/reference/leaderboard-models`. */
  idle?: number;
  /** The empty space under the figure in its still, in percent. */
  drop?: number;
  /** The share of its height that hangs under its body. */
  floor?: number;
}

export const BOSS_FIGURE: Record<string, BossFigure> = {
  abyssal_sire: { npc: 5886 },
  alchemical_hydra: { npc: 8615, idle: 8233 },
  amoxliatl: { npc: 13685, idle: 11528 },
  araxxor: { npc: 13668, idle: 11473, drop: 27 },
  artio: { npc: 11992, idle: 10011 },
  barrows_chests: { npc: 1673, idle: 2065 },
  bryophyta: { npc: 8195, idle: 4656 },
  callisto: { npc: 6503, idle: 4919 },
  calvarion: { npc: 11993, idle: 9965 },
  cerberus: { npc: 5862, idle: 4484 },
  chaos_elemental: { npc: 2054, idle: 3144, drop: 4 },
  chaos_fanatic: { npc: 6619, idle: 2770 },
  commander_zilyana: { npc: 2205, idle: 6966 },
  corporeal_beast: { npc: 319, idle: 1678 },
  crazy_archaeologist: { npc: 6618, idle: 3846 },
  dagannoth_prime: { npc: 2266, idle: 2850 },
  dagannoth_rex: { npc: 2267, idle: 2850 },
  dagannoth_supreme: { npc: 2265, idle: 2850 },
  deranged_archaeologist: { npc: 7806, idle: 3846 },
  duke_sucellus: { npc: 12166 },
  general_graardor: { npc: 2215, idle: 7017 },
  giant_mole: { npc: 5779, idle: 3309, drop: 4 },
  grotesque_guardians: { npc: 7888, idle: 7797 },
  hespori: { npc: 8583, idle: 8222 },
  kalphite_queen: { npc: 963, idle: 6239, drop: 13 },
  king_black_dragon: { npc: 239, idle: 90 },
  kraken: { npc: 494, idle: 3989 },
  kreearra: { npc: 3162, idle: 6976, floor: 0.23 },
  kril_tsutsaroth: { npc: 3129, idle: 6935 },
  lunar_chests: { npc: 13011, idle: 10999 },
  maggot_king: { npc: 15742, idle: 13926, drop: 9, floor: 0.07 },
  mimic: { npc: 7979, idle: 8307 },
  nex: { npc: 11278, idle: 9177 },
  nightmare: { npc: 378, drop: 4 },
  obor: { npc: 7416, idle: 4650 },
  phantom_muspah: { npc: 12077, idle: 9913, drop: 4, floor: 0.13 },
  phosanis_nightmare: { npc: 9416, idle: 8593 },
  scurrius: { npc: 7221, idle: 10687 },
  skotizo: { npc: 7286, idle: 4675 },
  sol_heredit: { npc: 12821, idle: 10874 },
  spindel: { npc: 11998, idle: 9986, drop: 20 },
  tempoross: { npc: 10572, idle: 8895, drop: 7 },
  the_corrupted_gauntlet: { npc: 9035, idle: 8417 },
  the_gauntlet: { npc: 9021, idle: 8417 },
  the_hueycoatl: { npc: 14010, idle: 11668 },
  the_leviathan: { npc: 12214, idle: 10276 },
  the_whisperer: { npc: 12204, idle: 10230 },
  theatre_of_blood: { npc: 8374, idle: 8120, drop: 9 },
  theatre_of_blood_hard_mode: { npc: 8374, idle: 8120, drop: 9 },
  thermonuclear_smoke_devil: { npc: 499, idle: 1829 },
  tombs_of_amascut: { npc: 11762, idle: 9657 },
  tombs_of_amascut_expert: { npc: 11762, idle: 9657 },
  tzkal_zuk: { npc: 7706, idle: 7564 },
  tztok_jad: { npc: 3127, idle: 2650 },
  vardorvis: { npc: 12223, idle: 10337 },
  venenatis: { npc: 6504, idle: 5318, drop: 9 },
  vetion: { npc: 6611, idle: 9965 },
  vorkath: { npc: 8060, idle: 7948 },
  wintertodt: { npc: 7371, idle: 4424 },
  zalcano: { npc: 9049, idle: 8429 },
  zulrah: { npc: 2042, idle: 5070, drop: 38 },
};

/** The bosses whose model the API finds by name, because their own NPC sleeps, has no idle animation or is unknown here. */
export const NAMED_MODEL: Record<string, string> = {
  abyssal_sire: "Abyssal Sire",
  chambers_of_xeric: "Chambers of Xeric",
  chambers_of_xeric_challenge_mode: "Chambers of Xeric",
  doom_of_mokhaiotl: "Doom of Mokhaiotl",
  duke_sucellus: "Duke Sucellus",
  nightmare: "The Nightmare",
  sarachnis: "Sarachnis",
  scorpia: "Scorpia",
  the_royal_titans: "Royal Titans",
  yama: "Yama",
};

export const OTHERS = "Others";

/** The shelves of the Killcounts page, in order. A boss that is on none goes to Others. */
export const BOSS_SHELVES: Record<string, string[]> = {
  "Raids": ["chambers_of_xeric", "chambers_of_xeric_challenge_mode", "theatre_of_blood", "theatre_of_blood_hard_mode", "tombs_of_amascut", "tombs_of_amascut_expert"],
  "Slayer": ["kraken", "cerberus", "araxxor", "alchemical_hydra", "abyssal_sire", "thermonuclear_smoke_devil", "grotesque_guardians"],
  "God Wars": ["general_graardor", "commander_zilyana", "kril_tsutsaroth", "kreearra", "nex"],
  "Desert Treasure II": ["vardorvis", "duke_sucellus", "the_leviathan", "the_whisperer"],
  "Solo": ["zulrah", "vorkath", "phantom_muspah", "the_gauntlet", "the_corrupted_gauntlet", "phosanis_nightmare", "nightmare"],
  "Wilderness": ["calvarion", "artio", "spindel", "callisto", "vetion", "venenatis", "king_black_dragon", "chaos_elemental", "chaos_fanatic", "crazy_archaeologist"],
  "Varlamore": ["lunar_chests", "the_hueycoatl", "amoxliatl"],
  "Waves": ["tztok_jad", "tzkal_zuk", "sol_heredit"],
  "Skilling": ["wintertodt", "tempoross", "zalcano", "hespori"],
  "Classics": ["barrows_chests", "dagannoth_rex", "dagannoth_prime", "dagannoth_supreme", "giant_mole", "kalphite_queen", "corporeal_beast"],
  [OTHERS]: ["scurrius", "maggot_king", "deranged_archaeologist", "skotizo", "bryophyta", "obor", "mimic"],
};
