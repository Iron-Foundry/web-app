import type { PublicGoal } from "@/api/goals";
import { CATEGORY_STYLES } from "@/types/goals";
import { carriedStart, shareOf } from "./goalLists";

/** How far a goal is: a bar with its numbers, or only its state for a goal without a count. */
function Progress({ goal }: { goal: PublicGoal }): React.ReactElement {
  const share = shareOf(goal);
  const isDone = share === 1 || undefined;
  const unit = goal.unit === "xp" ? " XP" : goal.unit && ` ${goal.unit}`;
  if (goal.type === "checkbox") return <p className="cg-state" data-done={isDone}>{isDone ? "Complete" : "Not yet"}</p>;
  return (
    <>
      <div className="cg-bar" data-done={isDone}><i style={{ width: `${share * 100}%` }} /></div>
      <p className="cg-count"><span>{goal.current.toLocaleString()} of {goal.target.toLocaleString()}{unit}</span><b data-done={isDone}>{isDone ? "Complete" : `${Math.floor(share * 100)}%`}</b></p>
    </>
  );
}

function Name({ goal }: { goal: PublicGoal }): React.ReactElement {
  const start = carriedStart(goal);
  return <b>{goal.title}{start && <span className="cg-start">Started {start}</span>}</b>;
}

/** The goals of a player, each with its progress under it. */
export function GoalLines({ goals }: { goals: PublicGoal[] }): React.ReactElement {
  return (
    <ul className="cg-lines">
      {goals.map((goal) => (
        <li key={goal.id}>
          <div className="cg-line"><p><Name goal={goal} /><span className={`cg-kind is-${goal.category}`}>{CATEGORY_STYLES[goal.category].label}</span></p><Progress goal={goal} /></div>
        </li>
      ))}
    </ul>
  );
}
