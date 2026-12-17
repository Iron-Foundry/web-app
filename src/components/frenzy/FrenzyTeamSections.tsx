import { Flag, Target } from "lucide-react";
import { FrenzyActivityList } from "./FrenzyActivityList";
import { FrenzyMilestoneGroup, type MilestoneScroll } from "./FrenzyMilestoneGroup";
import { FrenzyMultiplierPanel } from "./FrenzyMultiplierPanel";
import { FrenzySourceCard } from "./FrenzySourceCard";
import { FrenzyTeamCharts } from "./FrenzyTeamCharts";
import { FrenzyTeamRail, sectionId, type RailEntry } from "./FrenzyTeamRail";
import { isMultiplierUnlocked, itemCountsByName } from "@/lib/frenzy";
import { cardFactor, itemKey, orderedTiers } from "@/lib/frenzyCard";
import type { FrenzyTeamDetail } from "@/types/frenzy";
import type { FrenzyTierData } from "@/types/frenzyTemplate";

function tierCount(tierName: string, tier: FrenzyTierData, progress: Record<string, number>): string {
  const items = tier.sources.flatMap((s) => s.items.map((i) => ({ i, key: itemKey(tierName, s.name, i.name) })));
  const done = items.filter(({ i, key }) => (progress[key] ?? 0) >= i.required).length;
  return `${done}/${items.length}`;
}

export function Section({ id, title, aside, children }: { id: string; title: string; aside?: string; children: React.ReactNode }): React.ReactElement {
  return (
    <section id={id} className="scroll-mt-4 space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-rs-bold text-2xl text-primary">{title}</h2>
        {aside && <span className="text-sm text-muted-foreground">{aside}</span>}
      </div>
      {children}
    </section>
  );
}

/** The grid columns that give the milestone groups present the whole width, at most three. */
export function milestoneColumns(groups: number): string {
  if (groups <= 1) return "";
  return groups === 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 xl:grid-cols-3";
}

/**
 * The breakpoint from which milestone group `index` scrolls inside the height of the shortest group, or null.
 * The shortest group has the fewest milestones. An empty group, or more than three groups, never scrolls.
 */
export function milestoneScroll(counts: number[], index: number): MilestoneScroll {
  const filled = counts.filter((n) => n > 0);
  if (counts.length > 3 || filled.length < 2 || (counts[index] ?? 0) === 0) return null;
  const shortest = counts.indexOf(Math.min(...filled));
  if (index === shortest) return null;
  return counts.length === 2 ? "sm" : "xl";
}

const PLAN_ENTRIES: RailEntry[] = [
  { id: sectionId("Priorities"), label: "Priorities", group: "Plan", icon: Target },
  { id: sectionId("Needs"), label: "Needs", group: "Plan", icon: Flag },
];

/** The rail and the sections of a team page. `plan` opens the sections on the viewer's own team. */
export function FrenzyTeamSections({ detail, teamSlug, plan }: { detail: FrenzyTeamDetail; teamSlug: string; plan?: React.ReactNode }): React.ReactElement {
  const { template, progress, scores } = detail;
  const icons = template.section_icons;
  const itemCounts = itemCountsByName(template.tiers, progress.item_progress);
  const unlocked = template.multipliers.filter((m) => isMultiplierUnlocked(m, itemCounts));
  const tiers = orderedTiers(template.tiers);
  const milestoneGroups = Object.entries(template.milestones).filter(([, list]) => list.length > 0);
  const entries: RailEntry[] = [
    ...(plan ? PLAN_ENTRIES : []),
    ...tiers.map(([name, tier]) => ({
      id: sectionId(name), label: name, count: tierCount(name, tier, progress.item_progress), group: "Items" as const, icon: tier.icon_url,
    })),
    { id: sectionId("Activities"), label: "Activities", count: String(template.activities.length), group: "Goals", icon: icons.Activities },
    { id: sectionId("Milestones"), label: "Milestones", count: String(Object.values(template.milestones).flat().length), group: "Goals", icon: icons.Milestones },
    { id: sectionId("Multipliers"), label: "Multipliers", count: `${unlocked.length}/${template.multipliers.length}`, group: "Goals", icon: icons.Multipliers },
    { id: sectionId("Charts"), label: "Charts", group: "Goals", icon: icons.Charts },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[13rem_minmax(0,1fr)]">
      <FrenzyTeamRail entries={entries} />
      <div className="min-w-0 space-y-8">
        {plan}
        {tiers.map(([name, tier]) => (
          <Section
            key={name}
            id={sectionId(name)}
            title={name}
            aside={`${tierCount(name, tier, progress.item_progress)} items · ${Math.floor(scores.tier_points[name] ?? 0).toLocaleString()} pts`}
          >
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {tier.sources.map((source) => (
                <FrenzySourceCard
                  key={source.name}
                  tierName={name}
                  source={source}
                  itemProgress={progress.item_progress}
                  factor={cardFactor(source.name, unlocked)}
                />
              ))}
            </div>
          </Section>
        ))}
        <Section id={sectionId("Activities")} title="Activities" aside={`${Math.floor(scores.activity_points).toLocaleString()} pts`}>
          <FrenzyActivityList activities={template.activities} activityProgress={progress.activity_progress} />
        </Section>
        <Section id={sectionId("Milestones")} title="Milestones" aside={`${Math.floor(scores.milestone_points).toLocaleString()} pts`}>
          <div className={`grid grid-cols-1 ${milestoneColumns(milestoneGroups.length)} gap-6`}>
            {milestoneGroups.map(([category, list], i, all) => (
              <FrenzyMilestoneGroup
                key={category}
                category={category}
                milestones={list}
                milestoneProgress={progress.milestone_progress}
                scroll={milestoneScroll(all.map(([, l]) => l.length), i)}
              />
            ))}
          </div>
        </Section>
        <Section id={sectionId("Multipliers")} title="Multipliers">
          <FrenzyMultiplierPanel multipliers={template.multipliers} itemCounts={itemCounts} />
        </Section>
        <FrenzyTeamCharts id={sectionId("Charts")} teamSlug={teamSlug} participants={detail.participants} />
      </div>
    </div>
  );
}
