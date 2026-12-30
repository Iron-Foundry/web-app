import { useMemo } from "react";
import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useBandwidth } from "@/hooks/useServices";
import type { MetricRecord } from "@/types/services";
import { CHART_CURSOR, ChartTooltip, formatXTick } from "./chartParts";
import { EndpointsTable } from "./EndpointsTable";
import { fmtBytes, fmtMs, fmtNum } from "./serviceFormat";
import { StatChip } from "./StatChip";

export function EndpointsView({ records, rangeDays, service }: { records: MetricRecord[]; rangeDays: number; service: string }) {
  const chartData = useMemo(() => {
    return [...records].reverse().map((r) => ({
      t: r.recorded_at,
      requests: (r.metrics.total_requests as number) ?? null,
      latency: (r.metrics.avg_latency_ms as number) ?? null,
      errors_4xx: (r.metrics.total_errors_4xx as number) ?? null,
      errors_5xx: (r.metrics.total_errors_5xx as number) ?? null,
    }));
  }, [records]);

  // Aggregate per-endpoint stats across all records in the selected range
  const aggregatedEndpoints = useMemo(() => {
    const agg: Record<string, {
      count: number; total_ms: number; max_p95: number;
      errors_4xx: number; errors_5xx: number;
      status_codes: Record<string, number>;
      total_req_bytes: number; total_resp_bytes: number;
    }> = {};
    for (const record of records) {
      const endpoints = record.metrics.endpoints as Record<string, Record<string, unknown>> | null;
      if (!endpoints) continue;
      for (const [endpoint, stats] of Object.entries(endpoints)) {
        if (!agg[endpoint]) agg[endpoint] = { count: 0, total_ms: 0, max_p95: 0, errors_4xx: 0, errors_5xx: 0, status_codes: {}, total_req_bytes: 0, total_resp_bytes: 0 };
        const n = (stats.count as number) ?? 0;
        agg[endpoint].count += n;
        agg[endpoint].total_ms += ((stats.avg_ms as number) ?? 0) * n;
        agg[endpoint].max_p95 = Math.max(agg[endpoint].max_p95, (stats.p95_ms as number) ?? 0);
        agg[endpoint].errors_4xx += (stats.errors_4xx as number) ?? 0;
        agg[endpoint].errors_5xx += (stats.errors_5xx as number) ?? 0;
        agg[endpoint].total_req_bytes += (stats.total_req_bytes as number) ?? 0;
        agg[endpoint].total_resp_bytes += (stats.total_resp_bytes as number) ?? 0;
        const sc = stats.status_codes as Record<string, number> | undefined;
        if (sc) {
          for (const [code, cnt] of Object.entries(sc)) {
            agg[endpoint].status_codes[code] = (agg[endpoint].status_codes[code] ?? 0) + cnt;
          }
        }
      }
    }
    return Object.fromEntries(
      Object.entries(agg).map(([endpoint, s]) => [
        endpoint,
        {
          count: s.count,
          avg_ms: s.count > 0 ? Math.round((s.total_ms / s.count) * 10) / 10 : 0,
          p95_ms: s.max_p95,
          errors_4xx: s.errors_4xx,
          errors_5xx: s.errors_5xx,
          status_codes: s.status_codes,
          avg_req_bytes: s.count > 0 ? Math.round(s.total_req_bytes / s.count) : 0,
          avg_resp_bytes: s.count > 0 ? Math.round(s.total_resp_bytes / s.count) : 0,
          total_req_bytes: s.total_req_bytes,
          total_resp_bytes: s.total_resp_bytes,
        },
      ])
    );
  }, [records]);

  const { data: allTimeBw } = useBandwidth(service, "endpoints");

  const stats = useMemo(() => {
    let totalRequests = 0, totalErrors = 0, latencySum = 0, latencyCount = 0;
    let rangeReqBytes = 0, rangeRespBytes = 0;
    for (const r of chartData) {
      totalRequests += r.requests ?? 0;
      totalErrors += (r.errors_4xx ?? 0) + (r.errors_5xx ?? 0);
      if (r.latency != null) { latencySum += r.latency; latencyCount++; }
    }
    for (const r of records) {
      rangeReqBytes += (r.metrics.total_req_bytes as number) ?? 0;
      rangeRespBytes += (r.metrics.total_resp_bytes as number) ?? 0;
    }
    return {
      totalRequests,
      totalErrors,
      avgLatency: latencyCount > 0 ? latencySum / latencyCount : 0,
      errorRate: totalRequests > 0 ? (totalErrors / totalRequests) * 100 : 0,
      rangeReqBytes,
      rangeRespBytes,
    };
  }, [chartData, records]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatChip label="Total requests" value={fmtNum(stats.totalRequests)} />
        <StatChip label="Avg latency" value={fmtMs(Math.round(stats.avgLatency))} />
        <StatChip label="Total errors" value={fmtNum(stats.totalErrors)} dim={stats.totalErrors === 0} />
        <StatChip label="Error rate" value={stats.errorRate > 0 ? `${stats.errorRate.toFixed(2)}%` : "-"} dim={stats.errorRate === 0} />
      </div>

      <div>
        <p className="text-xs text-muted-foreground mb-2 font-medium">Bandwidth</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatChip label={`In (${rangeDays}d range)`} value={fmtBytes(stats.rangeReqBytes)} dim={stats.rangeReqBytes === 0} />
          <StatChip label={`Out (${rangeDays}d range)`} value={fmtBytes(stats.rangeRespBytes)} dim={stats.rangeRespBytes === 0} />
          <StatChip label="In (all time)" value={fmtBytes(allTimeBw?.total_req_bytes ?? null)} dim={!allTimeBw?.total_req_bytes} />
          <StatChip label="Out (all time)" value={fmtBytes(allTimeBw?.total_resp_bytes ?? null)} dim={!allTimeBw?.total_resp_bytes} />
        </div>
      </div>

      {chartData.length > 0 && (
        <div>
          <p className="text-xs text-muted-foreground mb-2 font-medium">Request volume & latency</p>
          <ResponsiveContainer width="100%" height={200}>
            <ComposedChart data={chartData} margin={{ top: 4, right: 40, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis
                dataKey="t"
                tick={{ fontSize: 10 }}
                tickFormatter={(v) => formatXTick(v, rangeDays)}
                interval="preserveStartEnd"
              />
              <YAxis yAxisId="left" tick={{ fontSize: 10 }} width={40} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10 }} width={44} unit="ms" />
              <Tooltip content={ChartTooltip} cursor={CHART_CURSOR} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
              <Bar yAxisId="left" dataKey="requests" fill="#6366f1" opacity={0.7} name="requests" radius={[2, 2, 0, 0]} />
              <Line yAxisId="right" type="monotone" dataKey="latency" stroke="#f59e0b" dot={false} strokeWidth={2} name="avg ms" />
              <Line yAxisId="left" type="monotone" dataKey="errors_5xx" stroke="#ef4444" dot={false} strokeWidth={1.5} strokeDasharray="4 2" name="5xx errors" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}

      {Object.keys(aggregatedEndpoints).length > 0 && (
        <div>
          <p className="text-xs text-muted-foreground mb-2 font-medium">
            Per-endpoint breakdown - aggregated over {rangeDays}d
          </p>
          <EndpointsTable endpoints={aggregatedEndpoints} />
        </div>
      )}
    </div>
  );
}
