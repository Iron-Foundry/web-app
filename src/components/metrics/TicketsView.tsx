import { useMemo } from "react";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { MetricRecord } from "@/types/services";
import { CHART_CURSOR, ChartTooltip, formatXTick } from "./chartParts";
import { fmtNum } from "./serviceFormat";
import { StatChip } from "./StatChip";

function fmtDuration(seconds: number | null | undefined): string {
  if (!seconds) return "-";
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export function TicketsView({ records, rangeDays }: { records: MetricRecord[]; rangeDays: number }) {
  const chartData = useMemo(() => {
    return [...records].reverse().map((r) => ({
      t: r.recorded_at,
      open_count: (r.metrics.open_count as number) ?? null,
      closed_today: (r.metrics.closed_today as number) ?? null,
    }));
  }, [records]);

  const latest = records[0]?.metrics ?? {};
  const avgResolutionSeconds = latest.avg_resolution_seconds_30d as number | undefined;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <StatChip label="Open tickets" value={fmtNum(latest.open_count as number)} />
        <StatChip label="Closed today" value={fmtNum(latest.closed_today as number)} />
        <StatChip label="Avg resolution (30d)" value={fmtDuration(avgResolutionSeconds)} />
      </div>

      {chartData.length > 0 && (
        <div>
          <p className="text-xs text-muted-foreground mb-2 font-medium">Ticket volume over time</p>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis
                dataKey="t"
                tick={{ fontSize: 10 }}
                tickFormatter={(v) => formatXTick(v, rangeDays)}
                interval="preserveStartEnd"
              />
              <YAxis tick={{ fontSize: 10 }} width={36} allowDecimals={false} />
              <Tooltip content={ChartTooltip} cursor={CHART_CURSOR} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
              <Line
                type="monotone"
                dataKey="open_count"
                stroke="#6366f1"
                dot={false}
                strokeWidth={2}
                name="open"
              />
              <Line
                type="monotone"
                dataKey="closed_today"
                stroke="#22c55e"
                dot={false}
                strokeWidth={1.5}
                name="closed today"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
