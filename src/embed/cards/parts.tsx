import { readFileSync } from "fs";
import { join } from "path";
import type { CSSProperties, ReactElement } from "react";

export const TEXT = "#f3f1ec";
export const SOFT = "#b9bcc4";
export const VALUE = "#ffb347";

/** Letters filled with the colours of hot metal. */
export const HOT: CSSProperties = { backgroundImage: "linear-gradient(to top, #ffe14d, #ff9a2e 45%, #f0540f)", backgroundClip: "text", color: "transparent" };
export const PAGE: CSSProperties = { display: "flex", position: "relative", width: 1200, height: 630, fontFamily: "RuneScape" };
/** A column as tall as the card, its padding included. satori adds the padding to the height without `boxSizing`. */
export const COLUMN: CSSProperties = { display: "flex", flexDirection: "column", justifyContent: "space-between", boxSizing: "border-box", height: 630 };
export const CLAMP: CSSProperties = { display: "-webkit-box", WebkitBoxOrient: "vertical", overflow: "hidden" };

const LOGO = `data:image/png;base64,${readFileSync(join(import.meta.dir, "../../../public/og-image.png")).toString("base64")}`;

/** The clan mark and the address. The mark has empty edges, so its margins pull it in. */
export function Brand({ size }: { size: number }): ReactElement {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <img src={LOGO} alt="Iron Foundry" width={size} height={size} style={{ margin: `-${size * 0.2}px -${size * 0.12}px` }} />
      <div style={{ fontSize: 34, color: TEXT }}>ironfoundry.cc</div>
    </div>
  );
}
