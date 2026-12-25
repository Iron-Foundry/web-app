import { createRoute } from "@tanstack/react-router";
import { rootRoute } from "../__root";
import { FrenzyFrame } from "@/components/frenzy/pages/FrenzyFrame";
import { WholeBoard } from "@/components/frenzy/pages/WholeBoard";
import { useActiveEvent } from "@/hooks/useFrenzy";

export const frenzyBoardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/activities/frenzy/board",
  component: FrenzyBoardPage,
});

function FrenzyBoardPage(): React.ReactElement {
  const { data: event } = useActiveEvent();
  return <FrenzyFrame>{event && <WholeBoard />}</FrenzyFrame>;
}
