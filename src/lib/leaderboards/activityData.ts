/** What stands for each timed activity: a boss metric, a boss by name, or an item. Data only. */

export const ACTIVITY_METRIC: Record<string, string> = {
  "Alchemical Hydra": "alchemical_hydra",
  "Amoxliatl": "amoxliatl",
  "Araxxor": "araxxor",
  "Chambers of Xeric": "chambers_of_xeric",
  "Colosseum": "sol_heredit",
  "Corrupted Gauntlet": "the_corrupted_gauntlet",
  "Duke Sucellus": "duke_sucellus",
  "Fight Caves": "tztok_jad",
  "Gauntlet": "the_gauntlet",
  "Grotesque Guardians": "grotesque_guardians",
  "Hespori": "hespori",
  "Hueycoatl": "the_hueycoatl",
  "Inferno": "tzkal_zuk",
  "Leviathan": "the_leviathan",
  "Maggot King": "maggot_king",
  "Mimic": "mimic",
  "Nightmare": "nightmare",
  "Phantom Muspah": "phantom_muspah",
  "Phosani's Nightmare": "phosanis_nightmare",
  "Tempoross": "tempoross",
  "Theatre of Blood": "theatre_of_blood",
  "Tombs of Amascut": "tombs_of_amascut",
  "TzHaar-Ket-Rak's Challenges": "tztok_jad",
  "Vardorvis": "vardorvis",
  "Vorkath": "vorkath",
  "Whisperer": "the_whisperer",
  "Zulrah": "zulrah",
};

/** The bosses with no killcount board here. The API finds their model by name. */
export const ACTIVITY_NAMED: Record<string, { boss: string; shelf: string }> = {
  "Brutus": { boss: "Brutus", shelf: "Others" },
  "Doom of Mokhaiotl": { boss: "Doom of Mokhaiotl", shelf: "Varlamore" },
  "Mad Angel": { boss: "The Mad Angel", shelf: "Others" },
  "Royal titans": { boss: "Royal Titans", shelf: "Others" },
  "The Fractured Archive": { boss: "The Fractured Archive", shelf: "Raids" },
  "Yama": { boss: "Yama", shelf: "Others" },
};

export const ACTIVITY_ITEM: Record<string, number> = {
  "Colossal Wyrm": 30038,
  "Gwenith Glide": 32349,
  "Hallowed Sepulchre": 24711,
  "Jubbly Jive": 32349,
  "Prifddinas agility course": 23962,
  "Shayzien Rooftops": 11849,
  "Sledding": 4084,
  "Tempor Tantrum": 32349,
};

export const COURSES = "Courses and trials";
export const QUESTS = "Quests";
export const QUEST_FIGHTS = new Set(["Fragment of Seren", "Galvek", "Glough"]);

/** The shelves of the Personal Bests page, in order. */
export const PB_SHELVES = ["Raids", "Desert Treasure II", "Solo", "Waves", "Slayer", "Varlamore", "Skilling", "Others", COURSES, QUESTS];
