import { createRoute } from "@tanstack/react-router";
import { rootRoute } from "../__root";
import { FrenzyFrame } from "@/components/frenzy/pages/FrenzyFrame";
import { FrenzyPlayersPage } from "@/components/frenzy/players/FrenzyPlayersPage";

export const frenzyPlayersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/activities/frenzy/players",
  component: FrenzyPlayersRoutePage,
});

function FrenzyPlayersRoutePage(): React.ReactElement {
  return (
    <FrenzyFrame>
      <div className="fz-plain is-players">
        <div data-stage-host className="relative w-full space-y-6"><FrenzyPlayersPage /></div>
      </div>
    </FrenzyFrame>
  );
}
