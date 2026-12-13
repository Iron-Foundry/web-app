import { calcItemPoints, cardPoints } from "@/lib/frenzy";
import { STATE_TEXT, cardState, isFrenzyCard, isTypedCard, itemKey, itemState } from "@/lib/frenzyCard";
import { FrenzyCardFire } from "./FrenzyCardFire";
import { FrenzyCardMultiplier } from "./FrenzyCardMultiplier";
import { FrenzyItemList } from "./FrenzyItemList";
import { FrenzyRatePopover } from "./FrenzyRatePopover";
import { SourceFlagButton } from "./plan/FrenzyTeamPlanContext";
import { SubmitEntryButton } from "./submit/FrenzySubmitEntry";
import type { FrenzyItem, FrenzySource } from "@/types/frenzyTemplate";

interface Props {
  tierName: string;
  source: FrenzySource;
  itemProgress: Record<string, number>;
  factor: number;
}

export function FrenzyCardImage({ source }: { source: FrenzySource }): React.ReactElement {
  if (source.icon_url) return <img src={source.icon_url} alt={source.name} className="h-9 w-9 object-contain" />;
  if (isTypedCard(source)) {
    return (
      <div role="img" aria-label={`${source.name}: ${source.items.length} items`} className="grid h-9 w-9 grid-cols-2 place-items-center rounded-md bg-muted p-0.5">
        {source.items.slice(0, 4).map((item) =>
          item.icon_url ? <img key={item.name} src={item.icon_url} alt={item.name} className="h-3.5 w-3.5 object-contain" /> : <span key={item.name} />,
        )}
      </div>
    );
  }
  return <div role="img" aria-label={`${source.name} has no image`} className="h-9 w-9 rounded-md bg-muted" />;
}

function Pips({ total, filled }: { total: number; filled: number }): React.ReactElement {
  if (total > 8) return <span className="text-xs text-muted-foreground tabular-nums">{Math.min(filled, total)}/{total}</span>;
  return (
    <span className="flex gap-0.5" title={`${Math.min(filled, total)}/${total}`}>
      {Array.from({ length: total }).map((_, i) => (
        <span key={i} className={`h-2 w-2 rounded-full ${i < filled ? "bg-green-500" : "bg-muted-foreground/30"}`} />
      ))}
    </span>
  );
}

function ItemRow({ item, obtained, tierName, sourceName }: { item: FrenzyItem; obtained: number; tierName: string; sourceName: string }): React.ReactElement {
  const state = itemState(item, obtained);
  const earned = calcItemPoints(item, obtained);
  return (
    <li className="flex items-center gap-2.5 rounded-md bg-muted/40 px-2 py-1.5 text-sm">
      {item.icon_url ? <img src={item.icon_url} alt={item.name} className="h-6 w-6 object-contain shrink-0 frenzy-item-glow" /> : <span className="h-6 w-6 shrink-0" />}
      <span className={`flex-1 min-w-0 truncate ${STATE_TEXT[state]}`}>{item.name}</span>
      <Pips total={item.required + Math.max(0, item.duplicate_required)} filled={obtained} />
      <span className={`w-12 text-right text-xs font-semibold tabular-nums ${earned > 0 ? STATE_TEXT[state] : "text-muted-foreground"}`}>
        +{earned > 0 ? earned : item.points}
      </span>
      <SubmitEntryButton entry={{ kind: "item", name: item.name, tier: tierName, source: sourceName, icon: item.icon_url, unit: null }} />
    </li>
  );
}

export function FrenzySourceCard({ tierName, source, itemProgress, factor }: Props): React.ReactElement {
  const obtained = (item: FrenzyItem): number => itemProgress[itemKey(tierName, source.name, item.name)] ?? 0;
  const states = source.items.map((item) => itemState(item, obtained(item)));
  const done = states.filter((s) => s !== "none").length;
  const points = cardPoints(tierName, source, itemProgress, factor);
  const held = source.items.filter((item) => obtained(item) >= 1).length;
  const total = source.items.length;
  const onFire = isFrenzyCard(tierName, source, itemProgress);
  return (
    <article className={`rounded-xl border bg-card p-4 space-y-3 ${onFire ? "frenzy-fire" : ""}`} title={source.hovertext || undefined}>
      {onFire && <FrenzyCardFire />}
      <div className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-3">
        <FrenzyCardImage source={source} />
        <div className="flex min-w-0 flex-col justify-between gap-1">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className={`font-rs-bold text-lg leading-tight ${STATE_TEXT[cardState(states)]}`}>{source.name}</h3>
              <SourceFlagButton tier={tierName} sourceName={source.name} />
            </div>
            <p className="flex flex-wrap gap-x-3 text-sm text-muted-foreground">
              <span>{done}/{total}</span>
              {factor > 1 && <span className="font-semibold text-yellow-500">{factor.toFixed(2)}x</span>}
              <span>{points.toLocaleString()} pts</span>
            </p>
          </div>
          <div className="flex items-center justify-between gap-2">
            <FrenzyCardMultiplier held={held} total={total} />
            <FrenzyRatePopover source={source} />
          </div>
        </div>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary" style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
      </div>
      <FrenzyItemList count={source.items.length}>
        {source.items.map((item) => (
          <ItemRow key={item.name} item={item} obtained={obtained(item)} tierName={tierName} sourceName={source.name} />
        ))}
      </FrenzyItemList>
    </article>
  );
}
