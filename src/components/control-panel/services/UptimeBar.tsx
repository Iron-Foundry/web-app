import { Tooltip as TooltipPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";
import type { ServiceUptime } from "@/types/services";

const STATUS_COLOR: Record<string, string> = {
  operational: "bg-green-500",
  incident: "bg-red-500",
  no_data: "bg-muted-foreground/20",
};

export function UptimeBar({ service }: { service: ServiceUptime }) {
  const days = service.days;

  return (
    <div className="flex items-center gap-3 min-w-0 py-2">
      <span className="text-xs font-mono text-muted-foreground w-32 shrink-0 truncate">
        {service.service_name}
      </span>

      <TooltipPrimitive.Provider delayDuration={0}>
        <div className="flex gap-px flex-1 h-8 items-stretch min-w-0">
          {days.map((day) => (
            <TooltipPrimitive.Root key={day.date}>
              <TooltipPrimitive.Trigger asChild>
                <div
                  className={cn(
                    "flex-1 rounded-[2px] cursor-default transition-opacity hover:opacity-75",
                    STATUS_COLOR[day.status]
                  )}
                />
              </TooltipPrimitive.Trigger>
              <TooltipPrimitive.Portal>
                <TooltipPrimitive.Content
                  side="top"
                  sideOffset={6}
                  className="z-50 rounded-md border border-border bg-popover px-2.5 py-1.5 text-xs text-popover-foreground shadow-md animate-in fade-in-0 zoom-in-95"
                >
                  <p className="font-medium">{new Date(day.date + "T00:00:00").toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" })}</p>
                  <p className={cn(
                    "capitalize",
                    day.status === "operational" && "text-green-500",
                    day.status === "incident" && "text-red-500",
                    day.status === "no_data" && "text-muted-foreground",
                  )}>
                    {day.status === "no_data" ? "No data" : day.status}
                  </p>
                  <TooltipPrimitive.Arrow className="fill-border" />
                </TooltipPrimitive.Content>
              </TooltipPrimitive.Portal>
            </TooltipPrimitive.Root>
          ))}
        </div>
      </TooltipPrimitive.Provider>

      <div className="text-xs tabular-nums text-muted-foreground w-14 shrink-0 text-right">
        {service.uptime_pct != null ? `${service.uptime_pct}%` : "-"}
      </div>
    </div>
  );
}

export function MetricValue({ value }: { value: unknown }) {
  if (value === null || value === undefined)
    return <span className="text-muted-foreground">-</span>;
  if (typeof value === "boolean")
    return (
      <span className={cn("font-medium", value ? "text-green-500" : "text-red-500")}>
        {value ? "yes" : "no"}
      </span>
    );
  if (typeof value === "number")
    return <span className="font-medium tabular-nums">{value.toLocaleString()}</span>;
  if (typeof value === "object") return null;
  return <span className="font-medium truncate max-w-[180px]">{String(value)}</span>;
}
