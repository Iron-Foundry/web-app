import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { FRENZY_FACTOR } from "@/lib/frenzyCard";

interface Props {
  /** Items on the card with at least one copy. */
  held: number;
  total: number;
}

/** The card's Frenzy multiplier: always shown, green once each item on the card has one copy. */
export function FrenzyCardMultiplier({ held, total }: Props): React.ReactElement {
  const active = total > 0 && held >= total;
  const left = Math.max(0, total - held);
  return (
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            aria-label={`Frenzy ${FRENZY_FACTOR}x, ${active ? "active" : `${left} items to go`}`}
            className={`text-xs tabular-nums ${active ? "font-semibold text-green-500" : "text-muted-foreground"}`}
          >
            Frenzy {FRENZY_FACTOR}x
          </button>
        </TooltipTrigger>
        <TooltipContent className="max-w-64 space-y-1">
          <p>Frenzy multiplies this card's points by {FRENZY_FACTOR} once each item on the card has one copy.</p>
          <p>An item that needs several copies counts after its first one. Duplicates do not count.</p>
          <p className="font-semibold">{active ? "Active." : `${left} of ${total} items to go.`}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
