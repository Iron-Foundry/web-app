import metricsConfig from "@/competition-metrics.toml";
import type { Competition } from "@/types/competitions";

export const METRIC_GROUPS: { name: string; metrics: string[] }[] = metricsConfig.groups;

export function toUtcIso(local: string): string {
  return new Date(local).toISOString();
}

function toLocalDatetime(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export interface Team {
  name: string;
  participants: string[];
}

export interface CompFormState {
  title: string;
  metric: string;
  type: "classic" | "team";
  starts_at: string;
  ends_at: string;
  participants: string[];
  teams: Team[];
}

export function emptyForm(): CompFormState {
  return { title: "", metric: "", type: "classic", starts_at: "", ends_at: "", participants: [], teams: [] };
}

export function formFromComp(c: Competition): CompFormState {
  return {
    title: c.title,
    metric: c.metric,
    type: (c.type === "team" ? "team" : "classic") as "classic" | "team",
    starts_at: toLocalDatetime(c.startsAt),
    ends_at: toLocalDatetime(c.endsAt),
    participants: [],
    teams: [],
  };
}
