import { useState } from "react";
import { placeTone } from "@/components/graph/scales";
import { cn } from "@/lib/utils";
import type { Standing, Standings } from "./standings";

function Skyline({ team, best, format }: { team: Standing; best: number; format: (value: number) => string }): React.ReactElement {
  const members = team.members ?? [];
  const [pointed, setPointed] = useState<Standing | null>(null);
  const shown = pointed ?? members[0];
  return (
    <figure className="skyline" style={{ "--tone": placeTone(team.place) } as React.CSSProperties}>
      <figcaption>
        <b className="font-rs-bold">{team.name}</b>
        <span className="font-rs-bold">+{format(team.gained)}</span>
      </figcaption>
      <ol onPointerLeave={() => setPointed(null)}>
        {members.map((member) => (
          <li key={member.name} className={cn(member === shown && "is-shown")} onPointerEnter={() => setPointed(member)}>
            <button type="button" aria-label={`${member.name}, +${format(member.gained)}`} onFocus={() => setPointed(member)} onClick={() => setPointed(member)}><i style={{ height: `${best ? (member.gained / best) * 100 : 0}%` }} /></button>
          </li>
        ))}
      </ol>
      {shown && <p><span>{shown.name}</span><span className="text-muted-foreground">+{format(shown.gained)} · {team.gained ? Math.round((shown.gained / team.gained) * 100) : 0}% of the team</span></p>}
    </figure>
  );
}

/** Who carried each team: a column for each member, on one scale for all teams. */
export function TeamGraph({ standings: { rows, format } }: { standings: Standings }): React.ReactElement {
  const best = Math.max(0, ...rows.flatMap(({ members }) => members?.map(({ gained }) => gained) ?? []));
  return <div className="skylines">{rows.map((team) => <Skyline key={team.name} team={team} best={best} format={format} />)}</div>;
}
