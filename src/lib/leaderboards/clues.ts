import type { LootRateRow } from "@/api/osrsclans";
import type { ClueTier } from "@/types/leaderboard";
import type { BoardEntry } from "./boards";
import { entriesFrom } from "./entries";

const SHOWN_DROPS = 6;
const ALL = "clue_scrolls_all";

/** The reward casket item of each tier, and the drops the tier is known for. */
export const CLUE_TIERS = [
  { tier: "beginner", casket: 23245, known: ["Mole slippers", "Shoulder parrot", "Demon feet", "Frog slippers", "Jester cape", "Sandwich lady hat"] },
  { tier: "easy", casket: 20546, known: ["Golden chef's hat", "Staff of Bob the Cat", "Ham joint", "Cape of skulls", "Flared trousers", "Monk's robe top (g)"] },
  { tier: "medium", casket: 20545, known: ["Ranger boots", "Holy sandals", "Wizard boots", "Penguin mask", "Black unicorn mask", "Spiked manacles"] },
  { tier: "hard", casket: 20544, known: ["Robin Hood hat", "3rd Age full helmet", "Gilded platebody", "Zamorak full helm", "Armadyl d'hide shield", "Enchanted top"] },
  { tier: "elite", casket: 20543, known: ["Rangers' tunic", "3rd Age longsword", "Gilded scimitar", "Sagacious spectacles", "Fremennik kilt", "Royal crown"] },
  { tier: "master", casket: 19836, known: ["3rd Age pickaxe", "3rd Age druidic robe top", "Bloodhound", "Gilded platebody", "Occult ornament kit", "Samurai kasa"] },
];

export interface CasketDrop {
  id: number;
  name: string;
  chance: number;
  price: number | null;
}

export interface ClueBoard {
  key: string;
  name: string;
  entries: BoardEntry[];
}

/** The boards from Beginner to Master, with All clues last. */
export function clueBoards(tiers: ClueTier[]): ClueBoard[] {
  const boardOf = (metric: string, name?: string): ClueBoard[] => tiers
    .filter((tier) => tier.metric === metric)
    .map((tier) => ({ key: metric, name: name ?? tier.display_name, entries: entriesFrom(tier.entries, ({ score }) => score) }));
  return [...CLUE_TIERS.flatMap(({ tier }) => boardOf(`clue_scrolls_${tier}`)), ...boardOf(ALL, "All clues")];
}

/** What a casket shows: the drops the tier is known for, then its dearest ones. */
export function casketDrops(rows: LootRateRow[], known: string[]): CasketDrop[] {
  const drops = new Map<number, CasketDrop>();
  for (const { item_id: id, item_name: name, chance, ge_price: price } of rows) if (id !== null && chance) drops.set(id, { id, name, chance, price });
  const dearest = [...drops.values()].sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
  const first = known.flatMap((name) => dearest.find((drop) => drop.name === name) ?? []);
  return [...first, ...dearest.filter((drop) => !first.includes(drop))].slice(0, SHOWN_DROPS);
}

/** The drops of the board at `index`. All clues shows the first drop of each tier. */
export function dropsOfBoard({ key }: ClueBoard, byTier: Record<string, CasketDrop[]>): CasketDrop[] {
  if (key === ALL) return CLUE_TIERS.flatMap(({ tier }) => byTier[tier]?.[0] ?? []);
  return byTier[key.replace("clue_scrolls_", "")] ?? [];
}

export const casketOf = (key: string): number | undefined => CLUE_TIERS.find(({ tier }) => key === `clue_scrolls_${tier}`)?.casket;
