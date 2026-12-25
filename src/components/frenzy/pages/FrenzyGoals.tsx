import { useState } from "react";
import { Lock, Unlock } from "lucide-react";
import { Choices } from "@/components/graph/Choices";
import { VirtualLines } from "@/components/lists/VirtualLines";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { calcTierEntryPoints, getTiersCompleted, isMultiplierUnlocked, itemCountsByName } from "@/lib/frenzy";
import type { FrenzyBoard, FrenzyTeamDetail } from "@/types/frenzy";
import type { FrenzyMultiplier, FrenzyTierEntry } from "@/types/frenzyTemplate";
import { whole } from "../board/cards";
import { FrenzyTierPoints } from "../FrenzyTierPoints";
import { TierEntryAction } from "../submit/FrenzySubmitEntry";

const LABELS: Record<string, string> = { killcount: "Kill Count", experience: "Experience", cluescroll: "Clue Scrolls", activities: "Activities" };
const GOAL_LINE = 44;
const MULTIPLIER_LINE = 86;

interface GoalView {
  kind: "activity" | "milestone";
  entry: FrenzyTierEntry;
  current: number;
}

const nextOf = ({ entry, current }: GoalView): number => [entry.tier1, entry.tier2, entry.tier3].find((tier) => current < tier) ?? entry.tier4;

function GoalLine({ goal, onOpen }: { goal: GoalView; onOpen: () => void }): React.ReactElement {
  const { entry, current } = goal;
  const points = calcTierEntryPoints(entry, current);
  return (
    <div className="vl-line fz-goal" style={{ "--share": Math.min(1, current / (nextOf(goal) || 1)) } as React.CSSProperties}>
      <button type="button" className="font-rs-bold" onClick={onOpen}>{entry.name}</button>
      <span>{current.toLocaleString()} / {nextOf(goal).toLocaleString()} {entry.unit}</span>
      <b className="font-rs-bold">{points > 0 ? `+${whole(points)}` : "0"}</b>
    </div>
  );
}

function GoalDialog({ goal, onClose }: { goal: GoalView; onClose: () => void }): React.ReactElement {
  const { kind, entry, current } = goal;
  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="fz sm:max-w-lg" aria-describedby={undefined}>
        <DialogHeader><DialogTitle className="font-rs-bold text-3xl">{entry.name}</DialogTitle></DialogHeader>
        <p className="fz-facts"><span>{current.toLocaleString()} {entry.unit}</span><span>{getTiersCompleted(entry, current)}/4 tiers</span><b className="font-rs-bold">{whole(calcTierEntryPoints(entry, current))} of {whole(calcTierEntryPoints(entry, Number.POSITIVE_INFINITY))} pts</b>{entry.multiplier > 1 && <span>x{entry.multiplier} on all four</span>}</p>
        <FrenzyTierPoints entry={entry} current={current} />
        <TierEntryAction entry={{ kind, name: entry.name, tier: null, source: null, icon: null, unit: entry.unit }} />
      </DialogContent>
    </Dialog>
  );
}

function Multiplier({ one, counts }: { one: FrenzyMultiplier; counts: Record<string, number> }): React.ReactElement {
  const isOpen = isMultiplierUnlocked(one, counts);
  const Icon = isOpen ? Unlock : Lock;
  return (
    <div className="fz-multiplier" data-open={isOpen || undefined} title={one.description || undefined}>
      <Icon aria-label={isOpen ? "Unlocked" : "Locked"} />
      <p>
        <b className="font-rs-bold">{one.name}</b>
        <span>{one.requirement.map((item, i) => <span key={item} className={counts[item] ? "text-mk-green" : undefined}>{i > 0 && ", "}{item}</span>)}</span>
        {one.affects.length > 0 && <span>For {one.affects.join(", ")}</span>}
      </p>
      <b className="font-rs-bold">x{one.factor}</b>
    </div>
  );
}

/** The milestones and the activities in one list, and the multipliers in the other. */
export function FrenzyGoals({ board, detail }: { board: FrenzyBoard; detail?: FrenzyTeamDetail }): React.ReactElement {
  const [open, setOpen] = useState<GoalView | null>(null);
  const groups: [string, GoalView[]][] = [
    ...Object.entries(board.milestones).map(([name, list]): [string, GoalView[]] => [name, list.map((entry) => ({ kind: "milestone", entry, current: detail?.progress.milestone_progress[entry.name] ?? 0 }))]),
    ["activities", board.activities.map((entry): GoalView => ({ kind: "activity", entry, current: detail?.progress.activity_progress[entry.name] ?? 0 }))],
  ];
  const filled = groups.filter(([, list]) => list.length > 0);
  const [group, setGroup] = useState(filled[0]?.[0] ?? "");
  const counts = itemCountsByName(board.tiers, detail?.progress.item_progress ?? {});
  const unlocked = board.multipliers.filter((one) => isMultiplierUnlocked(one, counts)).length;
  return (
    <section className="fz-goals">
      <div>
        <h2 className="comp-h2 font-rs-bold">Milestones{detail && <small>{whole(detail.scores.milestone_points + detail.scores.activity_points)} pts</small>}</h2>
        {filled.length > 1 && <Choices label="Milestones" names={filled.map(([name, list]) => [name, `${LABELS[name] ?? name} ${list.length}`])} open={group} onOpen={setGroup} />}
        {filled.length ? <VirtualLines items={filled.find(([name]) => name === group)?.[1] ?? []} keyOf={({ entry }) => entry.name} size={GOAL_LINE}>{(goal) => <GoalLine goal={goal} onOpen={() => setOpen(goal)} />}</VirtualLines> : <p className="text-muted-foreground">No milestones configured.</p>}
      </div>
      <div>
        <h2 className="comp-h2 font-rs-bold">Multipliers<small>{detail ? `${unlocked}/${board.multipliers.length}` : board.multipliers.length}</small></h2>
        {board.multipliers.length ? <VirtualLines items={board.multipliers} keyOf={({ name }) => name} size={MULTIPLIER_LINE}>{(one) => <Multiplier one={one} counts={counts} />}</VirtualLines> : <p className="text-muted-foreground">No multipliers configured.</p>}
      </div>
      {open && <GoalDialog goal={open} onClose={() => setOpen(null)} />}
    </section>
  );
}
