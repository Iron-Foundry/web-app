import { useMemo } from "react";
import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { MetricRecord } from "@/types/services";
import { CHART_CURSOR, ChartTooltip, formatXTick } from "./chartParts";
import { fmtNum } from "./serviceFormat";
import { StatChip } from "./StatChip";

export function MembersView({ records, rangeDays }: { records: MetricRecord[]; rangeDays: number }) {
  const chartData = useMemo(() => {
    const asc = [...records].reverse();
    return asc.map((r, i) => {
      const total = (r.metrics.total_users as number) ?? 0;
      const linked = (r.metrics.users_with_rsn as number) ?? 0;
      const prevTotal = i > 0 ? (((asc[i - 1]?.metrics.total_users) as number) ?? total) : total;
      const prevLinked = i > 0 ? (((asc[i - 1]?.metrics.users_with_rsn) as number) ?? linked) : linked;
      return {
        t: r.recorded_at,
        new_users: Math.max(0, total - prevTotal) || null,
        new_rsn: Math.max(0, linked - prevLinked) || null,
        coverage_pct: total > 0 ? Math.round((linked / total) * 100) : null,
      };
    });
  }, [records]);

  const latest = records[0]?.metrics ?? {};
  const total = (latest.total_users as number) ?? 0;
  const linked = (latest.users_with_rsn as number) ?? 0;
  const coverage = total > 0 ? ((linked / total) * 100).toFixed(1) : "-";

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <StatChip label="Total users" value={fmtNum(total)} />
        <StatChip label="RSN linked" value={fmtNum(linked)} />
        <StatChip label="Coverage" value={coverage !== "-" ? `${coverage}%` : "-"} />
      </div>

      {chartData.length > 0 && (
        <div>
          <p className="text-xs text-muted-foreground mb-2 font-medium">User growth & RSN coverage</p>
          <ResponsiveContainer width="100%" height={220}>
            <ComposedChart data={chartData} margin={{ top: 4, right: 40, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis
                dataKey="t"
                tick={{ fontSize: 10 }}
                tickFormatter={(v) => formatXTick(v, rangeDays)}
                interval="preserveStartEnd"
              />
              <YAxis yAxisId="left" tick={{ fontSize: 10 }} width={40} allowDecimals={false} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10 }} width={36} unit="%" domain={[0, 100]} />
              <Tooltip content={ChartTooltip} cursor={CHART_CURSOR} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
              <Bar yAxisId="left" dataKey="new_users" stackId="growth" fill="#6366f1" opacity={0.85} name="new users" radius={[0, 0, 0, 0]} />
              <Bar yAxisId="left" dataKey="new_rsn" stackId="growth" fill="#22c55e" opacity={0.85} name="new RSN links" radius={[2, 2, 0, 0]} />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="coverage_pct"
                stroke="#f59e0b"
                dot={false}
                strokeWidth={1.5}
                strokeDasharray="4 2"
                name="coverage %"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
