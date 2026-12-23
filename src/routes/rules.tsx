import { createRoute } from "@tanstack/react-router";
import { rootRoute } from "./__root";
import { PageHead } from "@/components/layout/PageHead";
import { CLAN_RULES } from "@/lib/clanRules";

export const rulesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/rules",
  component: RulesPage,
});

function RulesPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 py-6">
      <PageHead title="Clan Rules" lede="By joining Iron Foundry you agree to abide by the following rules." />
      <ol className="space-y-3">
        {CLAN_RULES.map((rule, i) => (
          <li key={rule} className="flex gap-5 rounded-xl border border-border bg-card px-5 py-4">
            <span className="w-8 shrink-0 font-rs-bold text-3xl leading-none text-mark">{i + 1}</span>
            <p className="leading-relaxed text-mk-body">{rule}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
