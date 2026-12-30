import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export interface EndpointRow {
  endpoint: string;
  count: number;
  avg_ms: number;
  p95_ms: number;
  errors_4xx: number;
  errors_5xx: number;
  error_pct: number;
  status_codes: Record<string, number>;
  avg_req_bytes: number;
  avg_resp_bytes: number;
  total_req_bytes: number;
  total_resp_bytes: number;
}

const HTTP_STATUS_LABELS: Record<string, string> = {
  "400": "Bad Request",
  "401": "Unauthorized",
  "403": "Forbidden",
  "404": "Not Found",
  "405": "Method Not Allowed",
  "408": "Request Timeout",
  "409": "Conflict",
  "410": "Gone",
  "422": "Unprocessable Entity",
  "429": "Too Many Requests",
  "500": "Internal Server Error",
  "502": "Bad Gateway",
  "503": "Service Unavailable",
  "504": "Gateway Timeout",
};

export function EndpointErrorSheet({
  row,
  open,
  onOpenChange,
}: {
  row: EndpointRow | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  if (!row) return null;

  const errorCodes = Object.entries(row.status_codes)
    .filter(([code]) => parseInt(code) >= 400)
    .sort(([a], [b]) => parseInt(a) - parseInt(b));

  const codes4xx = errorCodes.filter(([c]) => parseInt(c) < 500);
  const codes5xx = errorCodes.filter(([c]) => parseInt(c) >= 500);
  const totalErrors = errorCodes.reduce((s, [, n]) => s + n, 0);

  function ErrorGroup({
    title,
    codes,
    accent,
  }: {
    title: string;
    codes: [string, number][];
    accent: string;
  }) {
    if (codes.length === 0) return null;
    return (
      <div className="space-y-2">
        <p className={cn("text-xs font-semibold uppercase tracking-wide", accent)}>{title}</p>
        <div className="rounded-lg border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/30 border-b border-border">
              <tr>
                <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Code</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Status</th>
                <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Count</th>
                <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {codes.map(([code, count]) => (
                <tr key={code} className="hover:bg-muted/20">
                  <td className="px-3 py-2.5 font-mono font-semibold">{code}</td>
                  <td className="px-3 py-2.5 text-muted-foreground">
                    {HTTP_STATUS_LABELS[code] ?? "Unknown"}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums font-medium">
                    {count.toLocaleString()}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-muted-foreground">
                    {totalErrors > 0 ? `${((count / totalErrors) * 100).toFixed(1)}%` : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader className="pb-4 border-b border-border">
          <SheetTitle className="font-mono text-sm break-all">{row.endpoint}</SheetTitle>
          <SheetDescription>
            {totalErrors.toLocaleString()} error{totalErrors !== 1 ? "s" : ""} out of{" "}
            {row.count.toLocaleString()} requests ({row.error_pct.toFixed(2)}% error rate)
          </SheetDescription>
        </SheetHeader>

        <div className="p-4 space-y-6">
          <ErrorGroup title="4xx Client Errors" codes={codes4xx} accent="text-yellow-500" />
          <ErrorGroup title="5xx Server Errors" codes={codes5xx} accent="text-red-500" />
          {errorCodes.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-8">No error data recorded yet.</p>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
