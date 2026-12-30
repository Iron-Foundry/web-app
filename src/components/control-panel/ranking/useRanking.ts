import { useEffect, useState } from "react";
import { apiFetch } from "@/api/client";

export interface Boss { name: string; points_per_kc: number; first_kill_bonus: number; tier_weight: number; log_scale: boolean }
export interface Skill { name: string; points_per_million_xp: number; milestone_99_bonus: number; milestone_200m_bonus: number; log_scale: boolean }
export interface Prestige { boss_name: string; multiplier: number }
export interface Config { version: 2; bosses: Boss[]; skills: Skill[]; prestige: Prestige[]; rank_thresholds: Record<string, number> }
export interface ChangedPlayer { rsn: string; current_rank: string | null; preview_rank: string; rank_changed: boolean; points_delta: number | null }
export interface Preview {
  players: ChangedPlayer[];
  breakdown: { avg_boss_pct: number; avg_skill_pct: number; rank_distribution: Record<string, number>; promotions: number; demotions: number; unchanged: number };
}

export interface Ranking {
  config: Config;
  change: (next: Partial<Config>) => void;
  preview: Preview | null;
  note: { ok: boolean; text: string } | null;
  busy: "preview" | "save" | null;
  runPreview: () => Promise<void>;
  save: () => Promise<void>;
}

/** The ranking config with its preview and its save. Null until it is loaded. A change clears the preview. */
export function useRanking(): { ranking: Ranking | null; error: string | null } {
  const [config, setConfig] = useState<Config | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [note, setNote] = useState<Ranking["note"]>(null);
  const [busy, setBusy] = useState<Ranking["busy"]>(null);
  useEffect(() => { apiFetch<Config>("/config/ranking").then(setConfig).catch(() => setNote({ ok: false, text: "Failed to load ranking config." })); }, []);
  if (!config) return { ranking: null, error: note?.text ?? null };

  async function send(kind: "preview" | "save", work: () => Promise<void>): Promise<void> {
    setBusy(kind);
    setNote(null);
    await work().catch((error: unknown) => setNote({ ok: false, text: error instanceof Error ? error.message : "The request failed." }));
    setBusy(null);
  }
  return {
    error: null,
    ranking: {
      config, preview, note, busy,
      change: (next) => { setConfig({ ...config, ...next }); setPreview(null); setNote(null); },
      runPreview: () => send("preview", async () => setPreview(await apiFetch<Preview>("/ranking/preview", { method: "POST", body: JSON.stringify(config) }))),
      save: () => send("save", async () => { await apiFetch("/config/ranking", { method: "PUT", body: JSON.stringify(config) }); setNote({ ok: true, text: "Config saved." }); }),
    },
  };
}

export const rankNumber = (rank: string | null): number => Number(rank?.replace(/\D/g, "") || 0);
/** The thresholds from the highest rank down, each with the name the players see. */
export const ranksOf = (config: Config): { key: string; name: string; from: number }[] =>
  Object.entries(config.rank_thresholds).sort(([, a], [, b]) => b - a).map(([key, from]) => ({ key, name: `Rank ${rankNumber(key)}`, from }));
/** The bosses by tier weight, the heaviest first. */
export const weightsOf = (bosses: Boss[]): [weight: number, bosses: Boss[]][] =>
  [...Map.groupBy(bosses, (boss) => boss.tier_weight)].sort(([a], [b]) => b - a);
