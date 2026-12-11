import { useMemo, useState } from "react";
import { cardEntries, type CardEntry } from "@/lib/frenzyCardEntries";
import type { FrenzyBoard } from "@/types/frenzy";
import { FrenzyMySubmissions } from "./FrenzyMySubmissions";
import { SubmitEntryContext } from "./FrenzySubmitEntry";
import { FrenzySubmitDialog } from "./FrenzySubmitDialog";
import { FrenzySubmitPanel } from "./FrenzySubmitPanel";

interface Props {
  eventId: number;
  teamName: string;
  board: FrenzyBoard;
  children: React.ReactNode;
}

/** The submit panel and Your submissions on the player's own team page, and Submit on each card row. */
export function FrenzyTeamSubmit({ eventId, teamName, board, children }: Props): React.ReactElement {
  const entries = useMemo(() => cardEntries(board), [board]);
  const [open, setOpen] = useState<CardEntry | null>(null);
  return (
    <SubmitEntryContext.Provider value={setOpen}>
      <div className="grid gap-5 lg:grid-cols-main-side">
        <FrenzySubmitPanel eventId={eventId} entries={entries} />
        <FrenzyMySubmissions eventId={eventId} entries={entries} />
      </div>
      {children}
      <FrenzySubmitDialog eventId={eventId} teamName={teamName} entry={open} onClose={() => setOpen(null)} />
    </SubmitEntryContext.Provider>
  );
}
