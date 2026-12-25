import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { GoalsCardHead } from "./GoalsCardHead";
import { applySnapshot } from "./goalSnapshot";
import { PresetPicker } from "./PresetPicker";
import { GoalRow } from "./GoalRow";
import { GoalForm, CheckboxGoalForm } from "./GoalForm";
import { getSnapshotCurrent, getClanCurrent, type PresetGoal } from "./presets";
import { useMyGoals } from "./useMyGoals";
import { useMySnapshot, useMyRankings } from "@/hooks/useMemberDashboard";
import { useAuth } from "@/context/AuthContext";
import type { LinkedAccount } from "@/api/accounts";
import type { Goal, GoalFormData } from "@/types/goals";

/** Yearly goal tracker per linked RSN, synced to backend and shareable. */
export function YearlyGoalsCard({ accounts, year = new Date().getFullYear() }: {
  accounts: LinkedAccount[];
  year?: number;
}): React.JSX.Element {
  const primary = accounts.find((a) => a.is_primary) ?? accounts[0];

  const [selectedRsn, setSelectedRsn]       = useState(primary?.rsn ?? "");
  const [addMode, setAddMode]               = useState<"preset" | "form" | "checkbox" | null>(null);
  const [selectedPreset, setSelectedPreset] = useState<PresetGoal | null>(null);
  const [editId, setEditId]                 = useState<string | null>(null);
  const [copied, setCopied]                 = useState(false);

  const { user }             = useAuth();
  const { data: snapshot }   = useMySnapshot(selectedRsn || null);
  const { data: rankings = [] } = useMyRankings(user?.discord_user_id);
  const { goals: saved, hasFailed, shareToken, save } = useMyGoals(selectedRsn, year);
  const goals = snapshot ? applySnapshot(saved ?? [], snapshot) : (saved ?? []);
  const isEditing = goals.some((g) => g.id === editId);

  function handleSelectRsn(rsn: string): void {
    setSelectedRsn(rsn);
    setAddMode(null);
    setEditId(null);
  }

  function handleAdd(data: GoalFormData): void {
    save([...goals, { ...data, id: crypto.randomUUID(), year }]);
    setAddMode(null);
    setSelectedPreset(null);
  }

  function handlePresetSelect(preset: PresetGoal): void {
    setSelectedPreset(preset);
    setAddMode("form");
  }

  function handleUpdate(id: string, data: Partial<Goal>): void {
    save(goals.map((g) => (g.id === id ? { ...g, ...data } : g)));
    setEditId(null);
  }

  function handleAddCheckbox(title: string, category: Goal["category"]): void {
    save([...goals, { id: crypto.randomUUID(), title, category, type: "checkbox", checked: false, current: 0, target: 1, unit: "", year }]);
    setAddMode(null);
  }

  function handleShare(): void {
    if (!shareToken) return;
    void navigator.clipboard.writeText(`${window.location.origin}/goals/${shareToken}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function cancelAdd(): void { setAddMode(null); setSelectedPreset(null); }

  const presetInitial: Partial<GoalFormData> | undefined = selectedPreset
    ? {
        title:    selectedPreset.title,
        category: selectedPreset.category,
        unit:     selectedPreset.unit,
        current:  selectedPreset.clanMetric
          ? getClanCurrent(selectedPreset, rankings, selectedRsn)
          : (snapshot ? Math.max(0, Math.round(getSnapshotCurrent(selectedPreset, snapshot))) : 0),
        wmMetricType: selectedPreset.metricType,
        wmMetric:     selectedPreset.metric,
      }
    : undefined;

  return (
    <Card>
      <GoalsCardHead
        year={year}
        accounts={accounts}
        selectedRsn={selectedRsn}
        onSelectRsn={handleSelectRsn}
        copied={copied}
        canShare={!!shareToken}
        onShare={handleShare}
        showAdd={!!saved && addMode === null && !isEditing}
        onAdd={() => setAddMode("preset")}
        fetchedAt={snapshot?.fetched_at}
      />
      <CardContent className="space-y-3">
        {!saved && <p className="text-sm text-muted-foreground">{hasFailed ? "Your goals could not be loaded. Try again later." : "Loading..."}</p>}
        {saved && goals.length === 0 && addMode === null && (
          <p className="text-sm text-muted-foreground italic">No goals set for {year} yet. Track OSRS milestones, clan targets, or anything else.</p>
        )}
        {goals.map((goal) =>
          editId === goal.id
            ? <GoalForm key={goal.id} initial={goal} onSubmit={(data) => handleUpdate(goal.id, data)} onCancel={() => setEditId(null)} />
            : <GoalRow key={goal.id} goal={goal} onEdit={() => setEditId(goal.id)} onDelete={() => save(goals.filter((g) => g.id !== goal.id))} onProgressUpdate={(current) => save(goals.map((g) => (g.id === goal.id ? { ...g, current } : g)))} onToggleCheck={(checked) => save(goals.map((g) => (g.id === goal.id ? { ...g, checked } : g)))} />
        )}
        {saved && addMode === "preset"   && <PresetPicker snapshot={snapshot} rankings={rankings} rsn={selectedRsn} onSelect={handlePresetSelect} onCustom={() => { setSelectedPreset(null); setAddMode("form"); }} onCheckbox={() => setAddMode("checkbox")} />}
        {saved && addMode === "form"     && <GoalForm initial={presetInitial} onSubmit={handleAdd} onCancel={cancelAdd} />}
        {saved && addMode === "checkbox" && <CheckboxGoalForm onSubmit={handleAddCheckbox} onCancel={cancelAdd} />}
      </CardContent>
    </Card>
  );
}
