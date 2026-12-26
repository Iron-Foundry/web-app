import { useState } from "react";
import type { PublicGoal } from "@/api/goals";
import { useMyGoals } from "@/components/profile/useMyGoals";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Goal } from "@/types/goals";
import { GoalLines } from "./GoalLines";

type Changes = Partial<Pick<Goal, "title" | "current" | "target">>;

/** The fields of one goal in the place of its line. A tracked goal has no field for its progress. */
function LineFields({ goal, onSave, onCancel }: { goal: Goal; onSave: (changes: Changes) => void; onCancel: () => void }): React.ReactElement {
  const [title, setTitle] = useState(goal.title);
  const [current, setCurrent] = useState(String(goal.current));
  const [target, setTarget] = useState(String(goal.target));
  const isText = goal.type === "checkbox";
  const isValid = title.trim() !== "" && (isText || Number(target) > 0);
  const submit = (e: React.FormEvent): void => {
    e.preventDefault();
    const numbers = isText ? {} : { target: Number(target), ...(!goal.wmMetricType && { current: Math.max(0, Number(current) || 0) }) };
    if (isValid) onSave({ title: title.trim(), ...numbers });
  };
  return (
    <form className="cg-fields" onSubmit={submit}>
      <label className="is-name">Goal<Input value={title} maxLength={80} autoFocus onChange={(e) => setTitle(e.target.value)} /></label>
      {!isText && !goal.wmMetricType && <label>Progress<Input type="number" min={0} step="any" value={current} onChange={(e) => setCurrent(e.target.value)} /></label>}
      {!isText && <label>Target<Input type="number" min={1} step="any" value={target} onChange={(e) => setTarget(e.target.value)} /></label>}
      <p><Button type="submit" size="sm" disabled={!isValid}>Save</Button><Button type="button" size="sm" variant="ghost" onClick={onCancel}>Cancel</Button></p>
    </form>
  );
}

function LineTools({ goal, onEdit, onRemove, onCheck }: { goal: Goal; onEdit: () => void; onRemove: () => void; onCheck: () => void }): React.ReactElement {
  const [isAsking, setAsking] = useState(false);
  if (isAsking) return <p className="cg-tools"><span>Remove this goal?</span><button type="button" className="is-remove" onClick={onRemove}>Remove</button><button type="button" onClick={() => setAsking(false)}>Keep</button></p>;
  return (
    <p className="cg-tools">
      {goal.type === "checkbox" && <button type="button" onClick={onCheck}>{goal.checked ? "Mark as not complete" : "Mark as complete"}</button>}
      <button type="button" onClick={onEdit}>Edit</button>
      <button type="button" onClick={() => setAsking(true)}>Remove</button>
    </p>
  );
}

/** The member's own goals of a year, each with its controls. `shown` holds the tracked numbers of the public list. */
export function EditLines({ rsn, year, shown }: { rsn: string; year: number; shown: PublicGoal[] }): React.ReactElement {
  const { goals, hasFailed, save } = useMyGoals(rsn, year);
  const [editId, setEditId] = useState<string | null>(null);
  if (!goals) return <>{hasFailed && <p className="cg-state">Your goals could not be loaded. Try again later.</p>}<GoalLines goals={shown} /></>;
  const numbers = new Map(shown.map(({ id, current }) => [id, current]));
  const own = goals.map((goal) => (goal.wmMetricType ? { ...goal, current: numbers.get(goal.id) ?? goal.current } : goal));
  const change = (id: string, changes: Partial<Goal>): void => {
    save(goals.map((goal) => (goal.id === id ? { ...goal, ...changes } : goal)));
    setEditId(null);
  };
  return (
    <ul className="cg-own-lines">
      {own.map((goal) => (
        <li key={goal.id}>
          {editId === goal.id
            ? <LineFields goal={goal} onSave={(changes) => change(goal.id, changes)} onCancel={() => setEditId(null)} />
            : <><GoalLines goals={[goal]} /><LineTools goal={goal} onEdit={() => setEditId(goal.id)} onRemove={() => save(goals.filter(({ id }) => id !== goal.id))} onCheck={() => change(goal.id, { checked: !goal.checked })} /></>}
        </li>
      ))}
    </ul>
  );
}
