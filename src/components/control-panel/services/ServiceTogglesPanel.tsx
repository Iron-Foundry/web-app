import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { servicesApi } from "@/api/services";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useServiceToggles } from "@/hooks/useServices";
import { cn } from "@/lib/utils";
import { useCan } from "../Confirm";

const SERVICE_LABELS: Record<string, string> = {
  wom_name_change: "WOM Name Changes",
  clan_stats: "Clan Stats",
  ranking: "Ranking",
  competition_snapshot: "Competition Snapshots",
  metric_compaction: "Metric Compaction",
  discord_chat: "Discord Chat Relay",
};

function ServiceSwitch({
  checked,
  onChange,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        "disabled:cursor-not-allowed disabled:opacity-50",
        checked ? "bg-green-500" : "bg-muted"
      )}
    >
      <span
        className={cn(
          "pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-lg transition-transform",
          checked ? "translate-x-4" : "translate-x-0"
        )}
      />
    </button>
  );
}

export function ServiceTogglesPanel(): React.ReactElement {
  const { data: toggles, isLoading } = useServiceToggles();
  const canEdit = useCan("staff.services", "edit");
  const queryClient = useQueryClient();
  const [pending, setPending] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function handleToggle(key: string, enabled: boolean) {
    if (!canEdit || pending) return;
    setPending(key);
    setErrors((prev) => ({ ...prev, [key]: "" }));
    try {
      await servicesApi.setToggle(key, enabled);
      await queryClient.invalidateQueries({ queryKey: ["services", "toggles"] });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Toggle failed";
      setErrors((prev) => ({ ...prev, [key]: msg }));
    } finally {
      setPending(null);
    }
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">Service Toggles</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-2">
            {[...Array(7)].map((_, i) => (
              <div key={i} className="h-8 animate-pulse rounded bg-muted" />
            ))}
          </div>
        ) : (
          <div className="divide-y divide-border/40">
            {Object.entries(SERVICE_LABELS).map(([key, label]) => (
              <div key={key} className="flex items-center justify-between py-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-sm font-mono truncate">{label}</span>
                  {errors[key] && (
                    <span className="text-xs text-destructive">{errors[key]}</span>
                  )}
                  {!toggles?.[key] && !errors[key] && (
                    <Badge variant="outline" className="text-xs text-muted-foreground">
                      disabled
                    </Badge>
                  )}
                </div>
                {canEdit ? (
                  <ServiceSwitch
                    checked={toggles?.[key] ?? true}
                    onChange={(v) => handleToggle(key, v)}
                    disabled={pending === key}
                  />
                ) : (
                  <span
                    className={cn(
                      "text-xs font-medium",
                      (toggles?.[key] ?? true) ? "text-green-500" : "text-muted-foreground"
                    )}
                  >
                    {(toggles?.[key] ?? true) ? "enabled" : "disabled"}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
        {!canEdit && (
          <p className="text-xs text-muted-foreground mt-3">
            Read-only. Senior Moderator permission required to change toggles.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
