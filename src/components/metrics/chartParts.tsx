import type { TooltipProps } from "recharts";

export const CHART_CURSOR = { stroke: "var(--border)", strokeWidth: 1 };

/** A time of day for a one-day range, else a month and day. */
export function formatXTick(iso: string, rangeDays: number): string {
  const d = new Date(iso);
  if (rangeDays <= 1) return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return d.toLocaleDateString([], { month: "short", day: "numeric" });
}

export function ChartTooltip({ active, payload, label }: TooltipProps<number, string>): React.ReactElement | null {
  if (!active || !payload?.length) return null;
  const items = payload.filter((p) => p.value != null);
  return (
    <div
      style={{
        backgroundColor: "var(--card)",
        border: "1px solid var(--border)",
        borderRadius: 6,
        padding: "8px 12px",
        fontSize: 11,
        boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
        minWidth: 160,
      }}
    >
      <p style={{ color: "var(--muted-foreground)", marginBottom: 6, fontSize: 10 }}>
        {label ? new Date(String(label)).toLocaleString() : ""}
      </p>
      {items.map((item) => (
        <div
          key={item.dataKey}
          style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}
        >
          <span
            style={{
              display: "inline-block",
              width: 7,
              height: 7,
              borderRadius: "50%",
              backgroundColor: item.color,
              flexShrink: 0,
            }}
          />
          <span style={{ color: item.color, flex: 1 }}>{item.name}</span>
          <span
            style={{
              color: "var(--card-foreground)",
              fontVariantNumeric: "tabular-nums",
              paddingLeft: 12,
            }}
          >
            {(item.value ?? 0).toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
}
