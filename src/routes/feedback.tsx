import { createRoute } from "@tanstack/react-router";
import { Head } from "@/components/feedback/BoardHead";
import { ReaderBoard } from "@/components/feedback/ReaderBoard";
import { useBoard } from "@/components/feedback/useBoard";
import { LavaPage } from "@/components/lava/LavaPage";
import { rootRoute } from "./__root";

export const feedbackRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/feedback",
  component: FeedbackBoardPage,
});

function FeedbackBoardPage(): React.ReactElement {
  const board = useBoard();
  return <LavaPage name="feedback"><ReaderBoard board={board} head={<Head board={board} />} /></LavaPage>;
}
