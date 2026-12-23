import { useEffect, useState } from "react";
import { Separator } from "@/components/ui/separator";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { API_URL, getAuthHeaders } from "@/context/AuthContext";
import { DISCORD_ROLE_ORDER, highestRole, type DiscordRole } from "@/lib/ranks";
import { StaffResponseCard, type Field, type ResponseEntry } from "./StaffResponseCard";

const CLAN_RANK_SET = new Set<DiscordRole>(DISCORD_ROLE_ORDER.filter((r) => r !== "Guest"));

/** The responses of one template, loaded when shown, with a filter by clan rank. */
export function TemplateResponses({ templateId }: { templateId: string }): React.ReactElement {
  const [fields, setFields] = useState<Field[] | null>(null);
  const [responses, setResponses] = useState<ResponseEntry[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [rankFilter, setRankFilter] = useState("all");

  useEffect(() => {
    if (responses !== null) return;
    setLoading(true);
    Promise.all([
      fetch(`${API_URL}/surveys/${templateId}/responses`, { headers: getAuthHeaders() }).then((r) =>
        r.ok ? (r.json() as Promise<ResponseEntry[]>) : Promise.resolve([]),
      ),
      fetch(`${API_URL}/surveys/${templateId}`, { headers: getAuthHeaders() }).then((r) =>
        r.ok ? (r.json() as Promise<{ fields: Field[] }>) : Promise.resolve({ fields: [] }),
      ),
    ])
      .then(([reps, detail]) => {
        setResponses(reps);
        setFields(detail.fields);
      })
      .catch(() => {
        setResponses([]);
        setFields([]);
      })
      .finally(() => setLoading(false));
  }, [templateId, responses]);

  const presentRanks = responses
    ? Array.from(
        new Set(
          responses
            .map((r) => highestRole(r.discord_roles ?? []))
            .filter((r): r is DiscordRole => r !== null && CLAN_RANK_SET.has(r)),
        ),
      )
    : [];
  const filtered =
    responses === null
      ? []
      : rankFilter === "all"
        ? responses
        : responses.filter((r) => highestRole(r.discord_roles ?? []) === rankFilter);

  return (
    <div className="space-y-3 pt-1">
      <Separator />
      {loading && <p className="text-sm text-muted-foreground">Loading…</p>}
      {!loading && responses !== null && (
        <>
          {presentRanks.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-muted-foreground shrink-0">Filter by rank:</span>
              <ToggleGroup
                type="single"
                variant="outline"
                value={rankFilter}
                onValueChange={(v) => v && setRankFilter(v)}
                className="flex-wrap"
              >
                <ToggleGroupItem value="all" className="h-6 px-2 text-xs">
                  All
                </ToggleGroupItem>
                {presentRanks.map((rank) => (
                  <ToggleGroupItem key={rank} value={rank} className="h-6 px-2 text-xs">
                    {rank}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>
          )}
          {filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {responses.length === 0 ? "No web responses yet." : "No responses match the selected rank."}
            </p>
          ) : (
            <div className="space-y-2">
              {filtered.map((resp) => (
                <StaffResponseCard key={resp.id} resp={resp} fields={fields ?? []} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
