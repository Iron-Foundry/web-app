import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { Team } from "./competitionForm";
import { ParticipantInput } from "./ParticipantInput";

interface TeamBuilderProps {
  value: Team[];
  onChange: (v: Team[]) => void;
  suggestions: string[];
}

export function TeamBuilder({ value, onChange, suggestions }: TeamBuilderProps) {
  function addTeam() {
    onChange([...value, { name: "", participants: [] }]);
  }

  function removeTeam(i: number) {
    onChange(value.filter((_, idx) => idx !== i));
  }

  function updateTeam(i: number, patch: Partial<Team>) {
    onChange(value.map((t, idx) => (idx === i ? { ...t, ...patch } : t)));
  }

  return (
    <div className="space-y-3">
      {value.map((team, i) => (
        <Card key={i} className="p-3">
          <div className="space-y-2">
            <div className="flex gap-2 items-center">
              <Input
                value={team.name}
                onChange={(e) => updateTeam(i, { name: e.target.value })}
                placeholder="Team name"
                className="h-8 text-sm"
              />
              <Button type="button" size="sm" variant="ghost" onClick={() => removeTeam(i)}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
            <ParticipantInput
              id={`team-${i}-participants`}
              value={team.participants}
              onChange={(p) => updateTeam(i, { participants: p })}
              suggestions={suggestions}
            />
          </div>
        </Card>
      ))}
      <Button type="button" size="sm" variant="outline" onClick={addTeam} className="w-full">
        <Plus className="h-4 w-4 mr-1" /> Add Team
      </Button>
    </div>
  );
}
