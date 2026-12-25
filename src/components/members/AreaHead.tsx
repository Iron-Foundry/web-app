import type { ReactNode } from "react";
import { NpcFigure, type NpcPlan } from "@/components/lava/NpcFigure";

/** The title of a members page with its figure at the right. */
export function AreaHead({ title, lede, figure, children }: { title: string; lede?: string | null; figure: NpcPlan; children?: ReactNode }): React.ReactElement {
  return (
    <header className="fb-head ar-head">
      <div>{children}<h1 className="font-rs-bold"><span className="lava-hot">{title}</span></h1>{lede && <p className="info-lede">{lede}</p>}</div>
      <NpcFigure {...figure} />
    </header>
  );
}

/** The line a page shows while it has no list to show. */
export const AreaNote = ({ children }: { children: ReactNode }): React.ReactElement => <p className="fb-note">{children}</p>;
