import { createRoute } from "@tanstack/react-router";
import { HotTitle } from "@/components/lava/HotTitle";
import { LavaPage } from "@/components/lava/LavaPage";
import { CLAN_RULES } from "@/lib/clanRules";
import { rootRoute } from "./__root";

export const rulesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/rules",
  component: RulesPage,
});

/** The title beside the plain list, with slow embers in the dark behind them. */
function RulesPage(): React.ReactElement {
  return (
    <LavaPage name="rules">
      <div className="lava-inner rules is-beside">
        <header><HotTitle words={["Clan", "Rules"]} /><p>By joining Iron Foundry you agree to abide by the following rules.</p></header>
        <ol>{CLAN_RULES.map((rule, i) => <li key={rule}><b className="font-rs-bold lava-hot">{i + 1}</b><p>{rule}</p></li>)}</ol>
      </div>
    </LavaPage>
  );
}
