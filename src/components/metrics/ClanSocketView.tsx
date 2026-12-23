import { useMemo } from "react";
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CHART_KINDS, chartRows, kindColor, kindLabel, kindTotals } from "@/lib/clanChatLineCounts";
import type { MetricRecord } from "@/types/services";
import { CHART_CURSOR, ChartTooltip, formatXTick } from "./chartParts";

/** The clan chat lines ClanSocket sent, by kind: a stacked chart and a totals table. */
export function ClanSocketView({ records, rangeDays }: { records: MetricRecord[]; rangeDays: number }): React.ReactElement {
  const rows = useMemo(() => chartRows(records), [records]);
  const totals = useMemo(() => kindTotals(records), [records]);
  const totalLines = totals.reduce((sum, [, count]) => sum + count, 0);

  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground font-medium">Clan chat - lines by kind</p>

      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={rows} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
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
          {CHART_KINDS.map((kind) => (
            <Area
              key={kind}
              type="monotone"
              dataKey={kind}
              stackId="lines"
              stroke={kindColor(kind)}
              fill={kindColor(kind)}
              fillOpacity={0.6}
              dot={false}
              strokeWidth={1}
              name={kindLabel(kind)}
            />
          ))}
          <Area
            type="monotone"
            dataKey="other"
            stackId="lines"
            stroke="#374151"
            fill="#374151"
            fillOpacity={0.4}
            dot={false}
            strokeWidth={1}
            name="Other"
          />
        </AreaChart>
      </ResponsiveContainer>

      <div>
        <p className="text-xs text-muted-foreground mb-2 font-medium">Event breakdown - totals over {rangeDays}d</p>
        <div className="overflow-x-auto rounded-md border border-border">
          <table className="w-full text-xs">
            <thead className="border-b border-border bg-muted/30">
              <tr>
                <th className="px-3 py-2 text-left font-medium text-muted-foreground">Event type</th>
                <th className="px-3 py-2 text-right font-medium text-muted-foreground">Count</th>
                <th className="px-3 py-2 text-right font-medium text-muted-foreground">Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {totals.map(([kind, count]) => (
                <tr key={kind} className="hover:bg-muted/20">
                  <td className="px-3 py-2 flex items-center gap-2">
                    <span
                      className="inline-block h-2 w-2 rounded-full shrink-0"
                      style={{ background: kindColor(kind) }}
                    />
                    {kindLabel(kind)}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums font-medium">{count.toLocaleString()}</td>
                  <td className="px-3 py-2 text-right tabular-nums text-muted-foreground">
                    {totalLines > 0 ? `${((count / totalLines) * 100).toFixed(1)}%` : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
