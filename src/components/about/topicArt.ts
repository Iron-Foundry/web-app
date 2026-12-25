import { itemModelUrl, npcModelUrl } from "@/api/osrsAssets";
import runewatch from "@/assets/runewatch.webp";
import type { FigurePlan } from "@/components/lava/figureRow";
import { GEM_IMAGE } from "@/lib/rankGems";

/** The art of a topic: 3D figures in one row, and flat images beside them. */
export interface TopicArt {
  figures: FigurePlan[];
  images: { src: string; alt: string }[];
}

const npc = (id: number, idle: number, alt: string, tall?: number): FigurePlan => ({ url: npcModelUrl(id, idle), alt, tall });
/** The NPC has no bell ring on OSRSClans, so this is a player in the crier's hat, coat and bell, with his beard and colours. */
const CRIER_OUTFIT = new URLSearchParams([["item", "12319"], ["item", "20240"], ["item", "20243"], ["kit", "11"], ["hair", "1"], ["legs", "8"], ["feet", "3"], ["animation", "7268"]]);
const TOWN_CRIER: FigurePlan = { url: `https://osrsclans.cc/api/v1/osrs/outfits/0.glb?${CRIER_OUTFIT}`, alt: "Town crier" };
const gem = (name: string): { src: string; alt: string } => ({ src: GEM_IMAGE[name]!, alt: `${name} rank gem` });

/** In the order of the topics: ranks, mentors, raid teams, events, trust, always something on. */
export const TOPIC_ART: TopicArt[] = [
  { figures: [], images: [gem("Sapphire"), gem("Ruby"), gem("Zenyte")] },
  { figures: [npc(403, 2561, "Vannaka"), npc(13441, 808, "Duradel"), npc(7108, 813, "Nieve")], images: [] },
  { figures: [npc(8374, 8120, "Verzik Vitur", 1.65), npc(7541, 7476, "Tekton", 1.8), npc(11762, 9657, "Tumeken's Warden", 2)], images: [] },
  {
    figures: [
      { url: itemModelUrl(1042), alt: "Blue partyhat", tall: 0.6, turns: true },
      npc(5792, 808, "Party Pete"),
      { url: itemModelUrl(21209), alt: "Birthday balloons", tall: 1.15, turns: true },
    ],
    images: [],
  },
  {
    figures: [
      { url: "https://osrsclans.cc/api/v1/osrs/objects/33012.glb", alt: "Justiciar armour on a stand in the Theatre of Blood", tall: 1.87 },
      npc(16652, 14683, "Ezekiel", 1.95),
    ],
    images: [{ src: runewatch, alt: "RuneWatch" }],
  },
  { figures: [TOWN_CRIER, npc(3291, 3948, "Postie Pete", 0.65)], images: [] },
];
