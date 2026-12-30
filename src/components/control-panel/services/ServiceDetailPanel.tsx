import { useEffect, useState } from "react";
import { ClanSocketView } from "@/components/metrics/ClanSocketView";
import { EndpointsView } from "@/components/metrics/EndpointsView";
import { GenericModuleView } from "@/components/metrics/GenericModuleView";
import { MembersView } from "@/components/metrics/MembersView";
import { formatUptime, timeAgo } from "@/components/metrics/serviceFormat";
import { TicketsView } from "@/components/metrics/TicketsView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useMetricHistory } from "@/hooks/useServices";
import type { ServiceStatus } from "@/types/services";

const RANGES = [
  { label: "1D", days: 1 },
  { label: "7D", days: 7 },
  { label: "30D", days: 30 },
  { label: "3M", days: 90 },
] as const;

const DEFAULT_MODULE: Record<string, string> = {
  "api-backend": "endpoints",
  "discord-server": "bot",
};

export function ServiceDetailPanel({ svc }: { svc: ServiceStatus }) {
  const defaultMod = DEFAULT_MODULE[svc.service_name] ?? "endpoints";
  const [selectedModule, setSelectedModule] = useState(defaultMod);
  const [rangeDays, setRangeDays] = useState(7);

  const from = new Date(Date.now() - rangeDays * 86400_000).toISOString();
  const { data, isPending } = useMetricHistory({
    service: svc.service_name,
    module: selectedModule,
    from,
    range: `${rangeDays}d`,
  });

  const modules = data?.modules ?? [];
  const activeModule = modules.includes(selectedModule) ? selectedModule : (modules[0] ?? selectedModule);
  // The first answer names the modules of the service. Without the default one, the panel loads the first of them.
  useEffect(() => setSelectedModule(activeModule), [activeModule]);

  return (
    <Card className="mt-2">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-4">
          <div>
            <CardTitle className="text-base font-mono">{svc.service_name}</CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              {svc.uptime_seconds != null ? `up ${formatUptime(svc.uptime_seconds)} · ` : ""}
              last seen {timeAgo(svc.last_seen)}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {RANGES.map((r) => (
              <Button
                key={r.label}
                variant={rangeDays === r.days ? "secondary" : "ghost"}
                size="sm"
                className="h-7 text-xs px-2.5"
                onClick={() => setRangeDays(r.days)}
              >
                {r.label}
              </Button>
            ))}
          </div>
        </div>

        {modules.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {modules.map((mod) => (
              <Button
                key={mod}
                variant={activeModule === mod ? "secondary" : "ghost"}
                size="sm"
                className="h-6 text-xs px-2 font-mono"
                onClick={() => setSelectedModule(mod)}
              >
                {mod}
              </Button>
            ))}
          </div>
        )}
      </CardHeader>

      <CardContent>
        {isPending ? (
          <div className="space-y-3">
            <div className="grid grid-cols-4 gap-3">
              {[...Array(4)].map((_, i) => <div key={i} className="h-16 animate-pulse rounded-lg bg-muted" />)}
            </div>
            <div className="h-48 animate-pulse rounded-lg bg-muted" />
          </div>
        ) : !data || data.records.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            No data for <span className="font-mono">{activeModule}</span> in the last {rangeDays}d.
          </p>
        ) : activeModule === "endpoints" ? (
          <EndpointsView records={data.records} rangeDays={rangeDays} service={svc.service_name} />
        ) : activeModule === "clansocket" ? (
          <ClanSocketView records={data.records} rangeDays={rangeDays} />
        ) : activeModule === "tickets" ? (
          <TicketsView records={data.records} rangeDays={rangeDays} />
        ) : activeModule === "members" ? (
          <MembersView records={data.records} rangeDays={rangeDays} />
        ) : (
          <GenericModuleView records={data.records} rangeDays={rangeDays} />
        )}
      </CardContent>
    </Card>
  );
}
