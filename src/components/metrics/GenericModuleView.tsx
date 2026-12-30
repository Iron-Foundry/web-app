import { useMemo } from "react";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { MetricRecord } from "@/types/services";
import { CHART_CURSOR, ChartTooltip, formatXTick } from "./chartParts";

const LINE_COLORS = ["#6366f1", "#22c55e", "#f59e0b", "#ec4899", "#14b8a6"];

export function GenericModuleView({ records, rangeDays }: { records: MetricRecord[]; rangeDays: number }) {
  const chartData = useMemo(() => {
    const reversed = [...records].reverse();
    const allKeys = Array.from(
      new Set(
        reversed.flatMap((r) =>
          Object.keys(r.metrics).filter((k) => typeof r.metrics[k] === "number")
        )
      )
    );
    return {
      rows: reversed.map((r) => ({
        t: r.recorded_at,
        ...Object.fromEntries(allKeys.map((k) => [k, r.metrics[k] ?? null])),
      })),
      keys: allKeys,
    };
  }, [records]);

  if (chartData.rows.length === 0)
    return <p className="text-sm text-muted-foreground text-center py-8">No data for this range.</p>;

  return (
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={chartData.rows} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
        <XAxis
          dataKey="t"
          tick={{ fontSize: 10 }}
          tickFormatter={(v) => formatXTick(v, rangeDays)}
          interval="preserveStartEnd"
        />
        <YAxis tick={{ fontSize: 10 }} width={40} />
        <Tooltip content={ChartTooltip} cursor={CHART_CURSOR} />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
        {chartData.keys.slice(0, 6).map((key, i) => (
          <Line
            key={key}
            type="monotone"
            dataKey={key}
            stroke={LINE_COLORS[i % LINE_COLORS.length]}
            dot={false}
            strokeWidth={1.5}
            name={key.replace(/_/g, " ")}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
