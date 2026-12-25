import { useState } from "react";
import { useLeaderboardModels } from "@/hooks/useReference";
import { fmtCompDate, fmtCompetitionLabel } from "@/lib/competitions";
import type { Competition } from "@/types/competitions";
import { metricArt } from "./metricArt";
import type { CompetitionPage } from "./useCompetitionPage";

const FIRST = 14;
const GROUPS: [Competition["status"], string][] = [["ongoing", "Ongoing"], ["upcoming", "Upcoming"], ["finished", "Ended"]];
const newestFirst = (list: Competition[]): Competition[] => [...list].sort((a, b) => b.startsAt.localeCompare(a.startsAt));

export function MetricStill({ metric }: { metric: string }): React.ReactElement | null {
  const { data: models } = useLeaderboardModels();
  const [failed, setFailed] = useState<string | null>(null);
  const { still } = metricArt(metric, models);
  if (!still || still === failed) return null;
  return <img src={still} alt={fmtCompetitionLabel(metric)} loading="lazy" onError={() => setFailed(still)} />;
}

/** All competitions on shelves, each with the boss or the cape it is about. */
export function CompetitionShelves({ page }: { page: CompetitionPage }): React.ReactElement {
  const [showsAll, setAll] = useState(false);
  return (
    <div>
      {GROUPS.map(([status, title]) => {
        const inside = newestFirst(page.competitions.filter((comp) => comp.status === status));
        if (!inside.length) return null;
        return (
          <section key={status} className="arena-shelf">
            <h2 className="font-rs-bold">{title}</h2>
            <div>
              <ul className="comp-shelf">
                {inside.slice(0, showsAll ? undefined : FIRST).map((comp) => (
                  <li key={comp.id}>
                    <button type="button" aria-pressed={comp.id === page.selected?.id} onClick={() => page.openCompetition(comp.id)}>
                      <span className="arena-stand"><MetricStill metric={comp.metric} /></span>
                      <b className="arena-name font-rs-bold font-normal">{comp.title}</b>
                      <span className="block text-sm text-muted-foreground">{fmtCompDate(comp.startsAt)}</span>
                    </button>
                  </li>
                ))}
              </ul>
              {inside.length > FIRST && <button type="button" className="!w-auto mt-5 text-muted-foreground hover:text-foreground" onClick={() => setAll(!showsAll)}>{showsAll ? "Show less" : `Show ${inside.length - FIRST} more`}</button>}
            </div>
          </section>
        );
      })}
    </div>
  );
}
