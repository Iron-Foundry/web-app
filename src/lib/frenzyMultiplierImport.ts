import type { FrenzyMultiplier, FrenzyTierData } from "@/types/frenzyTemplate";

export type MergeMode = "replace" | "add";

export type ParsedMultipliers =
  | { ok: true; multipliers: FrenzyMultiplier[] }
  | { ok: false; error: string };

export interface UnmatchedName {
  multiplier: string;
  kind: "source" | "item";
  name: string;
}

export interface TemplateNames {
  sources: string[];
  items: string[];
}

export function templateNames(tiers: Record<string, FrenzyTierData>): TemplateNames {
  const sources = new Set<string>();
  const items = new Set<string>();
  for (const tier of Object.values(tiers)) {
    for (const source of tier.sources ?? []) {
      if (source.name) sources.add(source.name);
      for (const item of source.items ?? []) {
        if (item.name) items.add(item.name);
      }
    }
  }
  return { sources: [...sources], items: [...items] };
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    // A pasted `"multipliers": [...]` fragment is valid JSON only inside braces.
    return JSON.parse(`{${text.trim().replace(/,\s*$/, "")}}`);
  }
}

function multiplierList(value: unknown): unknown[] | null {
  if (Array.isArray(value)) return value;
  if (value && typeof value === "object" && Array.isArray((value as { multipliers?: unknown }).multipliers)) {
    return (value as { multipliers: unknown[] }).multipliers;
  }
  return null;
}

function isStringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((v) => typeof v === "string");
}

function toMultiplier(raw: unknown): FrenzyMultiplier | null {
  if (!raw || typeof raw !== "object") return null;
  const m = raw as Record<string, unknown>;
  const name = typeof m.name === "string" ? m.name.trim() : "";
  const factor = m.factor;
  if (!name || typeof factor !== "number" || !Number.isFinite(factor) || factor <= 0) return null;
  if (!isStringList(m.affects) || !isStringList(m.requirement)) return null;
  const description = typeof m.description === "string" ? m.description : "";
  return { name, description, affects: m.affects, factor, requirement: m.requirement };
}

export function parseMultipliers(text: string): ParsedMultipliers {
  let value: unknown;
  try {
    value = parseJson(text);
  } catch {
    return { ok: false, error: "The text is not valid JSON." };
  }
  const list = multiplierList(value);
  if (!list) return { ok: false, error: "Paste a list of multipliers, or an object with a \"multipliers\" list." };
  if (list.length === 0) return { ok: false, error: "The list has no multipliers." };
  const multipliers: FrenzyMultiplier[] = [];
  for (const [index, raw] of list.entries()) {
    const parsed = toMultiplier(raw);
    if (!parsed) {
      return { ok: false, error: `Multiplier ${index + 1} needs a name, a factor above 0, and "affects" and "requirement" lists.` };
    }
    multipliers.push(parsed);
  }
  return { ok: true, multipliers };
}

export function unmatchedNames(multipliers: FrenzyMultiplier[], names: TemplateNames): UnmatchedName[] {
  const sources = new Set(names.sources);
  const items = new Set(names.items);
  return multipliers.flatMap((m) => [
    ...m.affects.filter((a) => !sources.has(a)).map((name) => ({ multiplier: m.name, kind: "source" as const, name })),
    ...m.requirement.filter((r) => !items.has(r)).map((name) => ({ multiplier: m.name, kind: "item" as const, name })),
  ]);
}

export function mergeMultipliers(
  current: FrenzyMultiplier[],
  incoming: FrenzyMultiplier[],
  mode: MergeMode,
): FrenzyMultiplier[] {
  if (mode === "replace") return [...incoming];
  const merged = [...current];
  for (const m of incoming) {
    const at = merged.findIndex((c) => c.name === m.name);
    if (at === -1) merged.push(m);
    else merged[at] = m;
  }
  return merged;
}
