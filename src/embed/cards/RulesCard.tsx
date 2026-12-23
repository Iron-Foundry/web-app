import type { ReactElement } from "react";
import { CLAN_RULES } from "../../lib/clanRules";
import { Brand, HOT, PAGE, TEXT, VALUE } from "./parts";

/** The rules of the clan, over a loop that is dark on its whole width. */
export function RulesCard(): ReactElement {
  return (
    <div style={PAGE}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 1200, height: 630, padding: "34px 56px 30px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontSize: 88, lineHeight: 0.95, ...HOT }}>Clan Rules</div>
          <Brand size={100} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
          {CLAN_RULES.map((rule, i) => (
            <div key={rule} style={{ display: "flex", fontSize: 34, lineHeight: 1.08 }}>
              <div style={{ width: 44, color: VALUE }}>{String(i + 1)}</div>
              <div style={{ width: 1044, color: TEXT }}>{rule}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
