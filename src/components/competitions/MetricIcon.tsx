import { useState } from "react";
import { fmtCompetitionLabel, type TabDescriptor } from "@/lib/competitions";
import { metricIconUrl } from "@/lib/metricIcons";
import { metricsOf } from "./standings";

/** The game's hiscore icon of a metric at its own 25 pixels. A missing image keeps its space, so the labels stay in line. */
export function MetricIcon({ tab }: { tab: TabDescriptor }): React.ReactElement {
  const [hasFailed, setFailed] = useState(false);
  const metric = metricsOf(tab)[0]!;
  const url = metricIconUrl(metric);
  return <span className="metric-icon">{url && !hasFailed && <img src={url} alt={`${fmtCompetitionLabel(metric)} icon`} loading="lazy" onError={() => setFailed(true)} />}</span>;
}
