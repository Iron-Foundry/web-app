import { useActiveBoard } from "@/hooks/useFrenzy";
import { tiersOf } from "../board/cards";
import { FrenzyTable } from "../board/FrenzyTable";
import { FrenzyGoals } from "./FrenzyGoals";

/** The whole board of the active event, with no team progress. */
export function WholeBoard(): React.ReactElement {
  const { data: board, isError } = useActiveBoard(true);
  if (isError) return <p className="text-destructive">The event board did not load.</p>;
  if (!board) return <p className="text-muted-foreground">Loading the event board...</p>;
  return <><FrenzyTable tiers={tiersOf(board)} hasTeam={false} /><FrenzyGoals board={board} /></>;
}
