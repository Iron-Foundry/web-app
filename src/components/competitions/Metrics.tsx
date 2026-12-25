import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { categorizeMetricTabs, tabKey, type MetricCategory } from "@/lib/competition-metric-groups";
import { MetricStill } from "./CompetitionShelves";
import { MetricIcon } from "./MetricIcon";
import { metricsOf } from "./standings";
import type { CompetitionPage } from "./useCompetitionPage";

/** Up to this many metrics stand beside the title as text. */
const FEW = 8;

export function matchingMetrics(categories: MetricCategory[], text: string): MetricCategory[] {
  const wanted = text.trim().toLowerCase();
  return categories.map(({ name, tabs }) => ({ name, tabs: tabs.filter(({ label }) => label.toLowerCase().includes(wanted)) })).filter(({ tabs }) => tabs.length > 0);
}

interface ListProps {
  page: CompetitionPage;
  categories: MetricCategory[];
  onPick: () => void;
}

function MetricList({ page, categories, onPick }: ListProps): React.ReactElement {
  const open = page.tab && !page.isPreview ? tabKey(page.tab) : null;
  if (!categories.length) return <p className="text-muted-foreground">No metric found.</p>;
  return (
    <>
      {categories.map(({ name, tabs }) => (
        <section key={name} className="metric-group">
          <h3 className="font-rs-bold">{name} <span className="text-muted-foreground">{tabs.length}</span></h3>
          <ul>
            {tabs.map((tab) => (
              <li key={tabKey(tab)}>
                <button type="button" aria-pressed={tabKey(tab) === open} onClick={() => { page.openMetric(tabKey(tab)); onPick(); }}>
                  <MetricIcon tab={tab} /><span>{tab.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

function Searched(props: ListProps): React.ReactElement {
  const [text, setText] = useState("");
  return (
    <>
      <Input value={text} onChange={(event) => setText(event.target.value)} placeholder="Search metrics..." aria-label="Search metrics" />
      <MetricList {...props} categories={matchingMetrics(props.categories, text)} />
    </>
  );
}

/** The open metric with its art, the metrics before and after it, and a dialog with all of them. */
function MetricMenu({ page }: { page: CompetitionPage }): React.ReactElement {
  const [isOpen, setOpen] = useState(false);
  const { tabs, tab } = page;
  const categories = useMemo(() => categorizeMetricTabs(tabs), [tabs]);
  const all = categories.flatMap((category) => category.tabs);
  const at = all.findIndex((one) => tab && tabKey(one) === tabKey(tab));
  const step = (by: number): void => page.openMetric(tabKey(all[(at + by + all.length) % all.length]!));
  return (
    <div className="metric-menu">
      <button type="button" aria-label="Metric before" onClick={() => step(at < 0 ? 0 : -1)}><ArrowLeft className="h-6 w-6" /></button>
      <button type="button" aria-haspopup="dialog" className="metric-open" onClick={() => setOpen(true)}>
        {tab && <span className="metric-art"><MetricStill metric={metricsOf(tab)[0]!} /></span>}
        <span><b className="font-rs-bold font-normal">{tab?.label ?? "Metric"}</b><small className="text-muted-foreground">{at < 0 ? "" : `${at + 1} of `}{all.length} metrics</small></span>
        <ChevronDown className="h-5 w-5" />
      </button>
      <button type="button" aria-label="Metric after" onClick={() => step(1)}><ArrowRight className="h-6 w-6" /></button>
      <Dialog open={isOpen} onOpenChange={setOpen}>
        <DialogContent className="board-dialog metric-dialog lava-scope">
          <DialogTitle className="font-rs-bold text-4xl font-normal leading-none">Metrics</DialogTitle>
          <DialogDescription>{all.length} in this competition</DialogDescription>
          <Searched page={page} categories={categories} onPick={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** A few metrics as text, by category. One metric needs no choice. */
function MetricChoice({ page }: { page: CompetitionPage }): React.ReactElement | null {
  const { tabs, tab, isPreview, openMetric } = page;
  if (tabs.length < 2 && !isPreview) return null;
  return (
    <div className="board-modes comp-metrics">
      {categorizeMetricTabs(tabs).map(({ name, tabs: inside }) => (
        <div key={name}>
          <span className="text-muted-foreground">{name}</span>
          <p>{inside.map((one) => <button key={tabKey(one)} type="button" className="board-choice has-icon" aria-pressed={!isPreview && tab !== undefined && tabKey(one) === tabKey(tab)} onClick={() => openMetric(tabKey(one))}><MetricIcon tab={one} />{one.label}</button>)}</p>
        </div>
      ))}
    </div>
  );
}

/** The choice of the metric: text beside the title for a few, and a menu for many. */
export function Metrics({ page }: { page: CompetitionPage }): React.ReactElement | null {
  return page.tabs.length > FEW ? <MetricMenu page={page} /> : <MetricChoice page={page} />;
}
