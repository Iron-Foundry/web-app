import { useMemo, useState } from "react";
import { FilterToolbar } from "@/components/leaderboards/FilterToolbar";
import { LogsStage } from "@/components/leaderboards/LogsStage";
import { PlayerName, RankGem } from "@/components/leaderboards/PlayerName";
import { useIsPhone } from "@/hooks/useIsPhone";
import { useOwnRsns } from "@/hooks/useOwnRsns";
import { passesRank, rankCounts, type BoardEntry } from "@/lib/leaderboards/boards";
import { playerOutfit, type GearModels } from "@/lib/leaderboards/outfits";
import { formatNumber } from "@/lib/leaderboards/recordValues";

interface LogsBoardProps {
  entries: BoardEntry[];
  /** The slots of a full collection log. */
  max: number;
  gear: GearModels | undefined;
  isReady: boolean;
}

/** The highest collection logs on their pillars, and all of them in a list. */
export function LogsBoard({ entries, max, gear, isReady }: LogsBoardProps): React.ReactElement {
  const ownRsns = useOwnRsns();
  const count = useIsPhone() ? 5 : 11;
  const [rank, setRank] = useState<string | null>(null);
  const [text, setText] = useState("");
  const counts = useMemo(() => rankCounts(entries), [entries]);
  const passed = useMemo(() => entries.filter((entry) => passesRank(entry, rank)), [entries, rank]);
  const stands = useMemo(
    () => (isReady ? passed.slice(0, count).map((entry) => ({ name: entry.name, slots: entry.value, model: playerOutfit(gear, entry) })) : null),
    [passed, count, gear, isReady],
  );
  const found = passed.map((entry, i) => ({ ...entry, place: i + 1 })).filter(({ name }) => name.toLowerCase().includes(text.trim().toLowerCase()));

  return (
    <>
      <FilterToolbar search={text} onSearchChange={setText} placeholder="Search player..." rank={rank} onRankChange={setRank} rankCounts={counts} />
      <LogsStage max={max} count={count} stands={stands} />
      <ol className="logs-list">
        {found.map(({ name, rank: gem, value, place }) => (
          <li key={name} style={{ "--share": max ? value / max : 0 } as React.CSSProperties}>
            <span className="text-muted-foreground">{place}</span>
            <PlayerName name={name} ownRsns={ownRsns} className="truncate" />
            <RankGem rank={gem} />
            <b className="font-rs-bold font-normal">
              {formatNumber(value)}
              {max > 0 && <small className="text-muted-foreground"> / {formatNumber(max)}</small>}
            </b>
          </li>
        ))}
      </ol>
      {found.length === 0 && <p className="mt-8 text-muted-foreground">No collection log data matches this filter.</p>}
    </>
  );
}
