import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useOsrsBosses } from "@/hooks/useFrenzy";
import { useEfficiencyRates } from "@/hooks/useReference";
import { milestoneRate } from "@/lib/frenzyEhbPoints";
import { isFreeName, takenNames } from "@/lib/frenzyEntryNames";
import type { FrenzyActivity, FrenzyMilestone } from "@/types/frenzyTemplate";
import type { OsrsBoss } from "@/types/frenzy";
import { BossPicker } from "./BossPicker";
import { MilestoneRow } from "./MilestoneRow";

const CATEGORIES = ["killcount", "experience", "cluescroll"] as const;
type Category = (typeof CATEGORIES)[number];

const CATEGORY_LABELS: Record<Category, string> = {
  killcount: "Kill Count",
  experience: "Experience",
  cluescroll: "Clue Scrolls",
};
const RATE_KIND: Record<Category, "ehb" | "ehp" | null> = { killcount: "ehb", experience: "ehp", cluescroll: null };

const CLUE_TIERS = ["Beginner", "Easy", "Medium", "Hard", "Elite", "Master", "All"];
const SKILLS = [
  "Attack", "Strength", "Defence", "Ranged", "Prayer", "Magic", "Runecrafting",
  "Construction", "Hitpoints", "Agility", "Herblore", "Thieving", "Crafting",
  "Fletching", "Slayer", "Hunter", "Mining", "Smithing", "Fishing", "Cooking",
  "Firemaking", "Woodcutting", "Farming", "Sailing",
];
const SELECT = "h-8 w-full rounded-md border bg-background px-2 text-sm";

interface Props {
  milestones: Record<string, FrenzyMilestone[]>;
  /** The card's activities, whose names a milestone may not repeat. */
  activities: FrenzyActivity[];
  pointsPerEhb: number | null;
  onChange: (milestones: Record<string, FrenzyMilestone[]>) => void;
}

function emptyMilestone(): FrenzyMilestone {
  return {
    name: "", tier1: 100, tier2: 500, tier3: 1000, tier4: 5000,
    tier1_points: 10, tier2_points: 10, tier3_points: 10, tier4_points: 10,
    multiplier: 1, unit: "", req_factor: 1,
  };
}

interface NameInputProps {
  milestone: FrenzyMilestone;
  category: Category;
  taken: ReadonlySet<string>;
  onUpdate: (m: FrenzyMilestone) => void;
}

function NameInput({ milestone, category, taken, onUpdate }: NameInputProps): React.ReactElement {
  if (category === "killcount") {
    return <BossPicker value={milestone.name} taken={taken} onSelect={(b: OsrsBoss) => onUpdate({ ...milestone, name: b.name, unit: "KC" })} placeholder="Boss name..." />;
  }
  const experience = category === "experience";
  const names = experience ? SKILLS : CLUE_TIERS.map((t) => `Clue Scrolls (${t})`);
  return (
    <select value={milestone.name} className={SELECT} onChange={(e) => onUpdate({ ...milestone, name: e.target.value, unit: experience ? "XP" : "Scrolls" })}>
      <option value="">{experience ? "Select skill..." : "Select tier..."}</option>
      {names.filter((n) => isFreeName(n, taken)).map((n) => <option key={n} value={n}>{n}</option>)}
    </select>
  );
}

export function MilestoneEditor({ milestones, activities, pointsPerEhb, onChange }: Props): React.ReactElement {
  const [activeCategory, setActiveCategory] = useState<Category>("killcount");
  const { data: ehb = [] } = useEfficiencyRates("ehb");
  const { data: ehp = [] } = useEfficiencyRates("ehp");
  const { data: bosses = [] } = useOsrsBosses();
  const bossSlugs = useMemo(() => new Map(bosses.map((b) => [b.name.toLowerCase(), b.slug])), [bosses]);
  const currentMilestones: FrenzyMilestone[] = milestones[activeCategory] ?? [];
  const rateKind = RATE_KIND[activeCategory];

  function updateCategory(entries: FrenzyMilestone[]): void {
    onChange({ ...milestones, [activeCategory]: entries });
  }

  function rateOf(m: FrenzyMilestone) {
    if (activeCategory === "cluescroll") return null;
    return milestoneRate(activeCategory, m.name, [...ehb, ...ehp], bossSlugs);
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2 flex-wrap">
        {CATEGORIES.map((cat) => (
          <button key={cat} onClick={() => setActiveCategory(cat)}
            className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${activeCategory === cat ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}>
            {CATEGORY_LABELS[cat]}
            <span className="ml-1.5 text-xs opacity-70">{(milestones[cat] ?? []).length}</span>
          </button>
        ))}
      </div>
      <div className="space-y-2">
        {currentMilestones.map((m, i) => {
          const update = (next: FrenzyMilestone): void => updateCategory(currentMilestones.map((e, j) => (j === i ? next : e)));
          return (
            <MilestoneRow key={i} milestone={m} rateKind={rateKind} rate={rateOf(m)} pointsPerEhb={pointsPerEhb}
              nameInput={<NameInput milestone={m} category={activeCategory} taken={takenNames(activities, milestones, m.name)} onUpdate={update} />}
              onUpdate={update} onRemove={() => updateCategory(currentMilestones.filter((_, j) => j !== i))} />
          );
        })}
        <Button variant="outline" size="sm" onClick={() => updateCategory([...currentMilestones, emptyMilestone()])} className="w-full">
          <Plus className="h-4 w-4 mr-2" />
          Add {CATEGORY_LABELS[activeCategory]}
        </Button>
      </div>
    </div>
  );
}
