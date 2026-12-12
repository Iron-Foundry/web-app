import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useOsrsBosses } from "@/hooks/useFrenzy";
import { useEfficiencyRates } from "@/hooks/useReference";
import { milestoneRate } from "@/lib/frenzyEhbPoints";
import type { FrenzyMilestone } from "@/types/frenzyTemplate";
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

function NameInput({ milestone, category, onUpdate }: { milestone: FrenzyMilestone; category: Category; onUpdate: (m: FrenzyMilestone) => void }): React.ReactElement {
  if (category === "killcount") {
    return <BossPicker value={milestone.name} onSelect={(b: OsrsBoss) => onUpdate({ ...milestone, name: b.name, unit: "KC" })} placeholder="Boss name..." />;
  }
  const experience = category === "experience";
  return (
    <select value={milestone.name} className={SELECT} onChange={(e) => onUpdate({ ...milestone, name: e.target.value, unit: experience ? "XP" : "Scrolls" })}>
      <option value="">{experience ? "Select skill..." : "Select tier..."}</option>
      {experience
        ? SKILLS.map((s) => <option key={s} value={s}>{s}</option>)
        : CLUE_TIERS.map((t) => <option key={t} value={`Clue Scrolls (${t})`}>Clue Scrolls ({t})</option>)}
    </select>
  );
}

export function MilestoneEditor({ milestones, pointsPerEhb, onChange }: Props): React.ReactElement {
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
              nameInput={<NameInput milestone={m} category={activeCategory} onUpdate={update} />}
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
