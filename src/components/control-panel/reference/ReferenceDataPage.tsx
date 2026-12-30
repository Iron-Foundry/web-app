import { useState } from "react";
import type { LootCategory, LootSourceRow } from "@/api/osrsclans";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { sourceLabel } from "@/lib/lootTable";
import { registerPage } from "@/lib/permissions";
import { LongGrid } from "../LongList";
import { CATEGORIES, measured, rateOf, Rates, SourceDetail, SourceStill, State, useSources } from "./parts";

registerPage({
  id: "staff.reference-data",
  label: "Reference Data",
  description: "Drop tables and kill rates from OSRSClans, and Ironman efficiency rates from WiseOldMan.",
});

const Window = ({ source, close }: { source: LootSourceRow | null; close: () => void }): React.ReactElement => (
  <Dialog open={!!source} onOpenChange={(isOpen) => { if (!isOpen) close(); }}><DialogContent aria-describedby={undefined} className="cp-dialog cp-body is-large">{source && <><DialogTitle className="font-rs-bold">{sourceLabel(source.source)}</DialogTitle><SourceDetail source={source} /></>}</DialogContent></Dialog>
);

/** A card for each source with its boss. A press opens the kill rate and the drop table in a window. */
function Cards({ category, query }: { category: LootCategory; query: string }): React.ReactElement {
  const found = useSources(category, query);
  const [open, setOpen] = useState<string | null>(null);
  return (
    <>
      <State found={found} />
      {found.sources.length > 0 && <LongGrid least={240} size={250} listKey={`${category}-${query}`} fetchMore={found.fetchMore} cards={found.sources.map((source) => ({ key: source.source, body: <button type="button" className="cp-source" onClick={() => setOpen(source.source)}><SourceStill source={source} /><b>{sourceLabel(source.source)}</b><span>{rateOf(source)}, {measured(source)}</span></button> }))} />}
      <Window source={found.sources.find((one) => one.source === open) ?? null} close={() => setOpen(null)} />
    </>
  );
}

const TABS: [tab: LootCategory | "rates", label: string][] = [...CATEGORIES, ["rates", "Rates"]];

export function ReferenceDataPage(): React.ReactElement {
  const [tab, setTab] = useState<LootCategory | "rates">("boss");
  const [query, setQuery] = useState("");
  return (
    <div className="cp-new">
      <div className="cp-head"><div><h1>Reference Data</h1><p>Drop tables and kill rates from OSRSClans, and Ironman efficiency rates from WiseOldMan.</p></div></div>
      <div className="cp-part-titles">{TABS.map(([one, label]) => <button key={one} type="button" className="font-rs-bold" aria-current={one === tab ? "true" : undefined} onClick={() => setTab(one)}>{label}</button>)}</div>
      {tab === "rates" ? <Rates /> : (
        <div className="cp-stack">
          <Input aria-label="Search sources or items" placeholder="Search sources or items" value={query} onChange={(event) => setQuery(event.target.value)} />
          <div><Cards category={tab} query={query.trim()} /></div>
        </div>
      )}
    </div>
  );
}
