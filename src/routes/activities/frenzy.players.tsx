import { createRoute, Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { rootRoute } from "../__root";
import { Button } from "@/components/ui/button";
import { FrenzyPlayersPage } from "@/components/frenzy/players/FrenzyPlayersPage";

export const frenzyPlayersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/activities/frenzy/players",
  component: FrenzyPlayersRoutePage,
});

function FrenzyPlayersRoutePage(): React.ReactElement {
  return (
    <div data-stage-host className="relative mx-auto w-full max-w-6xl space-y-6 px-4 py-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link to="/activities/frenzy">
          <ChevronLeft className="mr-1 h-4 w-4" />
          PVM Frenzy
        </Link>
      </Button>
      <FrenzyPlayersPage />
    </div>
  );
}
