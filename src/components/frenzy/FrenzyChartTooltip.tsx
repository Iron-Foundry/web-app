interface TooltipEntry {
  name: string;
  value: number;
  color?: string;
  fill?: string;
}

interface Props {
  active?: boolean;
  payload?: TooltipEntry[];
  /** Shows only the highest `limit` entries and counts the rest. All entries show highest first. */
  limit?: number;
}

export function FrenzyChartTooltip({ active, payload, limit }: Props): React.ReactElement | null {
  if (!active || !payload?.length) return null;
  const ranked = [...payload].sort((a, b) => b.value - a.value);
  const shown = limit ? ranked.slice(0, limit) : ranked;
  const hidden = payload.length - shown.length;
  return (
    <div className="rounded border border-border bg-card px-3 py-2 text-xs shadow-lg space-y-1">
      {hidden > 0 && <p className="text-muted-foreground">Top {shown.length} of {payload.length}</p>}
      {shown.map((p) => (
        <div key={p.name} className="flex items-center gap-2">
          {(p.fill ?? p.color) && <span className="h-2 w-2 rounded-full shrink-0" style={{ background: p.fill ?? p.color }} />}
          <span className="text-muted-foreground">{p.name}</span>
          <span className="font-mono font-medium ml-auto pl-3">{p.value.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
}
