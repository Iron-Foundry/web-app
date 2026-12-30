import { useMemo, useState } from "react";
import { ChevronDown, ChevronsUpDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { EndpointErrorSheet, type EndpointRow } from "./EndpointErrorSheet";
import { fmtBytes, fmtMs, fmtNum } from "./serviceFormat";

type SortKey = "endpoint" | "count" | "avg_ms" | "p95_ms" | "errors_4xx" | "errors_5xx" | "error_pct" | "avg_req_bytes" | "avg_resp_bytes" | "total_req_bytes" | "total_resp_bytes";
type SortDir = "asc" | "desc";

function SortIcon({ col, sortKey, dir }: { col: SortKey; sortKey: SortKey; dir: SortDir }) {
  if (col !== sortKey) return <ChevronsUpDown className="h-3 w-3 opacity-40" />;
  return dir === "asc" ? (
    <ChevronUp className="h-3 w-3" />
  ) : (
    <ChevronDown className="h-3 w-3" />
  );
}

export function EndpointsTable({ endpoints }: { endpoints: Record<string, Record<string, unknown>> }) {
  const [sortKey, setSortKey] = useState<SortKey>("count");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [filter, setFilter] = useState("");
  const [sheetRow, setSheetRow] = useState<EndpointRow | null>(null);

  const rows = useMemo<EndpointRow[]>(() => {
    return Object.entries(endpoints).map(([endpoint, stats]) => {
      const errors_4xx = (stats.errors_4xx as number) ?? 0;
      const errors_5xx = (stats.errors_5xx as number) ?? 0;
      const count = (stats.count as number) ?? 0;
      return {
        endpoint,
        count,
        avg_ms: (stats.avg_ms as number) ?? 0,
        p95_ms: (stats.p95_ms as number) ?? 0,
        errors_4xx,
        errors_5xx,
        error_pct: count > 0 ? ((errors_4xx + errors_5xx) / count) * 100 : 0,
        status_codes: (stats.status_codes as Record<string, number>) ?? {},
        avg_req_bytes: (stats.avg_req_bytes as number) ?? 0,
        avg_resp_bytes: (stats.avg_resp_bytes as number) ?? 0,
        total_req_bytes: (stats.total_req_bytes as number) ?? 0,
        total_resp_bytes: (stats.total_resp_bytes as number) ?? 0,
      };
    });
  }, [endpoints]);

  const filtered = useMemo(
    () => (filter ? rows.filter((r) => r.endpoint.toLowerCase().includes(filter.toLowerCase())) : rows),
    [rows, filter]
  );

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      const cmp = typeof av === "string" ? av.localeCompare(bv as string) : (av as number) - (bv as number);
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("desc"); }
  }

  const Th = ({ label, col }: { label: string; col: SortKey }) => (
    <th
      className="px-3 py-2 text-left text-xs font-medium text-muted-foreground cursor-pointer select-none whitespace-nowrap hover:text-foreground"
      onClick={() => toggleSort(col)}
    >
      <span className="flex items-center gap-1">
        {label}
        <SortIcon col={col} sortKey={sortKey} dir={sortDir} />
      </span>
    </th>
  );

  return (
    <>
      <EndpointErrorSheet
        row={sheetRow}
        open={sheetRow !== null}
        onOpenChange={(v) => { if (!v) setSheetRow(null); }}
      />
      <div className="space-y-2">
        <input
          type="text"
          placeholder="Filter endpoints..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="w-full max-w-xs rounded-md border border-border bg-background px-3 py-1.5 text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        />
        <div className="overflow-x-auto rounded-md border border-border">
          <table className="w-full text-xs">
            <thead className="border-b border-border bg-muted/30">
              <tr>
                <Th label="Endpoint" col="endpoint" />
                <Th label="Requests" col="count" />
                <Th label="Avg (ms)" col="avg_ms" />
                <Th label="P95 (ms)" col="p95_ms" />
                <Th label="Avg req" col="avg_req_bytes" />
                <Th label="Avg resp" col="avg_resp_bytes" />
                <Th label="4xx" col="errors_4xx" />
                <Th label="5xx" col="errors_5xx" />
                <Th label="Error %" col="error_pct" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {sorted.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-3 py-6 text-center text-muted-foreground">
                    No endpoints match.
                  </td>
                </tr>
              ) : (
                sorted.map((row) => {
                  const hasErrors = row.errors_4xx > 0 || row.errors_5xx > 0;
                  return (
                    <tr
                      key={row.endpoint}
                      className={cn("hover:bg-muted/20 transition-colors", hasErrors && "cursor-pointer")}
                      onClick={hasErrors ? () => setSheetRow(row) : undefined}
                      title={hasErrors ? "Click to view error breakdown" : undefined}
                    >
                      <td className="px-3 py-2 font-mono text-[11px] whitespace-nowrap">{row.endpoint}</td>
                      <td className="px-3 py-2 tabular-nums">{fmtNum(row.count)}</td>
                      <td className={cn("px-3 py-2 tabular-nums", row.avg_ms > 500 && "text-yellow-500", row.avg_ms > 1000 && "text-red-500")}>
                        {fmtMs(row.avg_ms)}
                      </td>
                      <td className={cn("px-3 py-2 tabular-nums", row.p95_ms > 1000 && "text-yellow-500", row.p95_ms > 2000 && "text-red-500")}>
                        {fmtMs(row.p95_ms)}
                      </td>
                      <td className="px-3 py-2 tabular-nums text-muted-foreground">{fmtBytes(row.avg_req_bytes)}</td>
                      <td className="px-3 py-2 tabular-nums text-muted-foreground">{fmtBytes(row.avg_resp_bytes)}</td>
                      <td className={cn("px-3 py-2 tabular-nums", row.errors_4xx > 0 && "text-yellow-500 font-medium underline decoration-dotted")}>
                        {fmtNum(row.errors_4xx)}
                      </td>
                      <td className={cn("px-3 py-2 tabular-nums", row.errors_5xx > 0 && "text-red-500 font-medium underline decoration-dotted")}>
                        {fmtNum(row.errors_5xx)}
                      </td>
                      <td className={cn("px-3 py-2 tabular-nums", row.error_pct > 1 && "text-yellow-500", row.error_pct > 5 && "text-red-500 font-medium")}>
                        {row.error_pct > 0 ? `${row.error_pct.toFixed(1)}%` : "-"}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted-foreground">
          {sorted.length} endpoint{sorted.length !== 1 ? "s" : ""}
          {sorted.some((r) => r.errors_4xx > 0 || r.errors_5xx > 0) && " - click a row with errors to inspect"}
        </p>
      </div>
    </>
  );
}
