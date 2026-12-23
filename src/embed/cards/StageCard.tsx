import type { CSSProperties, ReactElement } from "react";
import { Brand, CLAMP, HOT, PAGE, SOFT, TEXT, VALUE } from "./parts";
import type { Fact, Place, StageText } from "./card";

const PLACE_COLOURS = ["#ffd76a", "#d5d9e2", "#e08a4a"];
const LONG_TITLE = 14;
const VERY_LONG_TITLE = 40;

function titleStyle(title: string): CSSProperties {
  if (title.length > VERY_LONG_TITLE) return { fontSize: 50, ...CLAMP, WebkitLineClamp: 3 };
  if (title.length > LONG_TITLE) return { fontSize: 66, ...CLAMP, WebkitLineClamp: 3 };
  return { fontSize: Math.min(120, Math.floor((520 / title.length) * 2.05)), display: "flex" };
}

function Places({ places }: { places: Place[] }): ReactElement {
  const isTopThree = places.length <= PLACE_COLOURS.length;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: isTopThree ? 10 : 7, width: 470 }}>
      {places.map(({ name, value }, i) => (
        <div key={name} style={{ display: "flex", alignItems: "flex-end", fontSize: isTopThree ? 40 : 34, lineHeight: 1, color: TEXT }}>
          <div style={{ width: 44, color: PLACE_COLOURS[i] ?? SOFT }}>{String(i + 1)}</div>
          <div style={{ flexGrow: 1 }}>{name}</div>
          <div style={{ color: VALUE }}>{value}</div>
        </div>
      ))}
    </div>
  );
}

function Facts({ facts }: { facts: Fact[] }): ReactElement {
  return (
    <div style={{ display: "flex", gap: 34 }}>
      {facts.map(({ value, label }) => (
        <div key={label} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ fontSize: 50, lineHeight: 1, color: TEXT }}>{value}</div>
          <div style={{ fontSize: 30, color: SOFT }}>{label}</div>
        </div>
      ))}
    </div>
  );
}

/** The text of a card, on the left of its art. The dark shade behind it is part of the baked loop. */
export function StageCard({ kicker, title, line, facts = [], places = [], art }: StageText & { art?: string }): ReactElement {
  return (
    <div style={PAGE}>
      {art ? <img src={art} alt={title} width={1200} height={630} style={{ position: "absolute", left: 0, top: 0 }} /> : null}
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 620, height: 630, padding: "48px 0 48px 60px" }}>
        <Brand size={110} />
        <div style={{ display: "flex", flexDirection: "column", gap: 10, width: 540 }}>
          <div style={{ fontSize: 36, color: SOFT }}>{kicker}</div>
          <div style={{ lineHeight: 0.95, ...HOT, ...titleStyle(title) }}>{title}</div>
          {line ? <div style={{ ...CLAMP, WebkitLineClamp: 3, fontSize: 32, lineHeight: 1.2, color: SOFT, marginTop: 8, width: 460 }}>{line}</div> : null}
        </div>
        {places.length ? <Places places={places} /> : <Facts facts={facts} />}
      </div>
    </div>
  );
}
