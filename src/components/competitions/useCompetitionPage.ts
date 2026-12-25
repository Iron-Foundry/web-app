import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useCompetitionList, useCompetitionMetricMap } from "@/hooks/useCompetitions";
import { tabKey } from "@/lib/competition-metric-groups";
import { buildMetricTabs, fmtCompetitionLabel, type TabDescriptor } from "@/lib/competitions";
import type { Competition } from "@/types/competitions";

const COPIED_MS = 2000;
const LATEST = "latest";

export interface CompetitionPage {
  competitions: Competition[];
  selected: Competition | undefined;
  tabs: TabDescriptor[];
  tab: TabDescriptor | undefined;
  /** The open metric is one the competition does not track. */
  isPreview: boolean;
  isLoading: boolean;
  isCopied: boolean;
  /** Why the page shows no standings, or null when it has some to show. */
  note: string | null;
  openCompetition: (id: number) => void;
  openMetric: (key: string) => void;
  copyLink: () => void;
}

/** "latest" opens the running competition, or else the next one. */
export function competitionFor(compId: string, competitions: Competition[]): Competition | undefined {
  const first = (status: Competition["status"]): Competition | undefined => competitions.find((c) => c.status === status);
  return compId === LATEST ? first("ongoing") ?? first("upcoming") : competitions.find((c) => String(c.id) === compId);
}

function noteFor(compId: string, selected: Competition | undefined, isLoading: boolean): string {
  if (isLoading) return "Loading...";
  if (selected) return "No metrics configured for this competition yet.";
  return compId === LATEST ? "No active competitions at this time." : "Competition not found.";
}

/** The open competition and metric of the address, and the acts of the page. `asked` is the metric in the address. */
export function useCompetitionPage(compId: string, asked: string | undefined): CompetitionPage {
  const router = useRouter();
  const [isCopied, setCopied] = useState(false);
  const { data: competitions = [], isLoading: isListLoading } = useCompetitionList();
  const { data: metricMap = {}, isLoading: isMapLoading } = useCompetitionMetricMap();
  const isLoading = isListLoading || isMapLoading;

  const selected = competitionFor(compId, competitions);
  const tabs = buildMetricTabs(selected ? metricMap[selected.id] ?? [] : []);
  const key = asked || (tabs[0] ? tabKey(tabs[0]) : "");
  const known = tabs.find((one) => tabKey(one) === key);
  const tab = known ?? (key ? { kind: "single" as const, metric: key, label: fmtCompetitionLabel(key) } : undefined);

  const go = (id: string, next: string | undefined): void => void router.navigate({ to: "/competitions/$compId", params: { compId: id }, search: { tab: next } });
  return {
    competitions, selected, tabs, tab, isPreview: Boolean(selected && tab && !known), isLoading, isCopied,
    note: selected && tab ? null : noteFor(compId, selected, isLoading),
    openCompetition: (id) => go(String(id), undefined),
    openMetric: (next) => go(compId, next || undefined),
    copyLink: () => {
      if (!selected) return;
      void navigator.clipboard.writeText(`${window.location.origin}/competitions/${selected.id}?t=${Math.floor(Date.now() / 1000)}`).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), COPIED_MS);
      });
    },
  };
}
