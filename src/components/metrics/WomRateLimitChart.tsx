import { useMemo } from "react";
import { Area, AreaChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useWomRateLimit } from "@/hooks/useServices";
import { CHART_CURSOR, ChartTooltip } from "./chartParts";

export function WomRateLimitChart() {
  const { data, isLoading } = useWomRateLimit();

  const chartData = useMemo(() => {
    if (!data) return [];
    return data.map((s) => ({
      t: new Date(s.ts * 1000).toISOString(),
      high: s.remaining,
      normal: Math.max(0, s.remaining - 5),
      low: Math.max(0, s.remaining - 25),
      utilized: 100 - s.remaining,
      queueHigh: s.queueHigh,
      queueNormal: s.queueNormal,
      queueLow: s.queueLow,
    }));
  }, [data]);

  const latest = data?.[data.length - 1];

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm">WOM Rate Limit</CardTitle>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            {latest && (
              <>
                <span>
                  <span className="text-red-400 font-mono font-medium">{latest.remaining}</span>
                  <span className="ml-1 mr-3">high</span>
                  <span className="text-indigo-400 font-mono font-medium">{Math.max(0, latest.remaining - 5)}</span>
                  <span className="ml-1 mr-3">normal</span>
                  <span className="text-slate-400 font-mono font-medium">{Math.max(0, latest.remaining - 25)}</span>
                  <span className="ml-1">low</span>
                </span>
              </>
            )}
            <span className="opacity-60">30-min window · refreshes 15s</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {isLoading ? (
          <div className="h-44 animate-pulse rounded bg-muted" />
        ) : chartData.length === 0 ? (
          <p className="text-sm text-muted-foreground py-6 text-center">No data yet - queue starts recording on first WOM request.</p>
        ) : (
          <div className="space-y-4">
            <div>
              <p className="text-xs text-muted-foreground mb-2 font-medium">Effective budget per priority tier</p>
              <ResponsiveContainer width="100%" height={160}>
                <LineChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis
                    dataKey="t"
                    tick={{ fontSize: 10 }}
                    tickFormatter={(v) => new Date(v).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    interval="preserveStartEnd"
                  />
                  <YAxis tick={{ fontSize: 10 }} width={32} domain={[0, 100]} />
                  <Tooltip content={ChartTooltip} cursor={CHART_CURSOR} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                  <Line type="monotone" dataKey="utilized" stroke="#f59e0b" strokeWidth={2} strokeDasharray="4 2" dot={false} name="utilized %" />
                  <Line type="monotone" dataKey="high" stroke="#ef4444" strokeWidth={2} dot={false} name="high (0–100)" />
                  <Line type="monotone" dataKey="normal" stroke="#6366f1" strokeWidth={2} dot={false} name="normal (0–95)" />
                  <Line type="monotone" dataKey="low" stroke="#94a3b8" strokeWidth={2} dot={false} name="low (0–75)" />
                </LineChart>
              </ResponsiveContainer>
            </div>
            {chartData.some((d) => d.queueHigh > 0 || d.queueNormal > 0 || d.queueLow > 0) && (
              <div>
                <p className="text-xs text-muted-foreground mb-2 font-medium">Queue depth by priority</p>
                <ResponsiveContainer width="100%" height={100}>
                  <AreaChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis
                      dataKey="t"
                      tick={{ fontSize: 10 }}
                      tickFormatter={(v) => new Date(v).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      interval="preserveStartEnd"
                    />
                    <YAxis tick={{ fontSize: 10 }} width={24} allowDecimals={false} />
                    <Tooltip content={ChartTooltip} cursor={CHART_CURSOR} />
                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                    <Area type="monotone" dataKey="queueHigh" stackId="q" stroke="#ef4444" fill="#ef4444" fillOpacity={0.7} dot={false} strokeWidth={1} name="high" />
                    <Area type="monotone" dataKey="queueNormal" stackId="q" stroke="#6366f1" fill="#6366f1" fillOpacity={0.6} dot={false} strokeWidth={1} name="normal" />
                    <Area type="monotone" dataKey="queueLow" stackId="q" stroke="#94a3b8" fill="#94a3b8" fillOpacity={0.5} dot={false} strokeWidth={1} name="low" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
