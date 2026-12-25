import { Check, Download, Link, X } from "lucide-react";
import { useNowTick } from "@/hooks/useNowTick";
import { fmtCompDate } from "@/lib/competitions";
import { countdownText } from "@/lib/timeLeft";
import { cn } from "@/lib/utils";
import type { Competition } from "@/types/competitions";
import { PreviewAsSelect, useExport } from "./CompetitionTools";
import type { CompetitionPage } from "./useCompetitionPage";

const STATUS: Record<Competition["status"], [string, string]> = { ongoing: ["Ongoing", "text-mk-green"], upcoming: ["Upcoming", "text-mk-blue"], finished: ["Ended", "text-muted-foreground"] };

function Countdown({ comp }: { comp: Competition }): React.ReactElement | null {
  const isOver = comp.status === "finished";
  useNowTick(!isOver);
  if (isOver) return null;
  const isLive = comp.status === "ongoing";
  return (
    <p className="comp-clock">
      <span className="text-muted-foreground">{isLive ? "Ends in" : "Starts in"}</span>
      <b className="lava-hot font-rs-bold font-normal tabular-nums">{countdownText(isLive ? comp.endsAt : comp.startsAt, Date.now())}</b>
    </p>
  );
}

/** The open competition: status, dates, type, title, countdown and the share link. */
export function CompetitionTitle({ comp, page }: { comp: Competition; page: CompetitionPage }): React.ReactElement {
  const [status, tone] = STATUS[comp.status];
  return (
    <header className="comp-title">
      <p className="text-muted-foreground">
        <span className={cn("font-bold", tone)}>{status}</span> · {fmtCompDate(comp.startsAt)} - {fmtCompDate(comp.endsAt)} · {comp.type === "team" ? "Team" : "Classic"}
        <button type="button" onClick={page.copyLink} title="Copy share link" aria-label="Copy share link" className="ml-3 align-middle hover:text-foreground">
          {page.isCopied ? <Check className="h-4 w-4 text-mk-green" /> : <Link className="h-4 w-4" />}
        </button>
      </p>
      <h1 className="font-rs-bold">{comp.title}</h1>
      <Countdown comp={comp} />
    </header>
  );
}

/** Preview a metric, and the Top 5 export. */
export function CompetitionActions({ page }: { page: CompetitionPage }): React.ReactElement {
  const { selected, tab, isPreview, openMetric } = page;
  const { exportMetrics, handleExport, exporting, exportError } = useExport(selected, String(selected?.id ?? ""), tab);
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-muted-foreground">
      <PreviewAsSelect onSelect={openMetric} />
      <button type="button" className="flex items-center gap-2 hover:text-foreground disabled:opacity-50" disabled={!exportMetrics.length || exporting} onClick={() => void handleExport()}>
        <Download className="h-4 w-4" /> {exporting ? "Exporting..." : exportError ? "Export failed" : "Export Top 5"}
      </button>
      {isPreview && tab && (
        <button type="button" className="flex items-center gap-2 text-mk-yellow" onClick={() => openMetric("")}>Previewing: {tab.label} <X className="h-4 w-4" aria-label="Exit preview" /></button>
      )}
    </div>
  );
}

/** What a member does so the competition counts them. */
export function PluginSteps(): React.ReactElement {
  return (
    <section className="comp-steps">
      <h2 className="font-rs-bold">XP Updater Plugin Required</h2>
      <ol>
        <li>Install and enable the <b>XP Updater</b> plugin in RuneLite, with the <b>WiseOldMan</b> option ticked.</li>
        <li>Log out once the competition has <b>started</b> to set your baseline snapshot.</li>
        <li>Log out before the competition <b>ends</b> to set an accurate final snapshot.</li>
      </ol>
    </section>
  );
}
