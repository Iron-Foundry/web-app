import { KINDS, percentOf, type KindKey } from "@/lib/frenzyPlayerCards";

type ByKind = Partial<Record<KindKey, number>>;

function shownKinds(byKind: ByKind): { key: KindKey; label: string; colour: string; pts: number }[] {
  return KINDS.map((k) => ({ ...k, pts: byKind[k.key] ?? 0 })).filter((k) => Math.round(k.pts) > 0);
}

const totalOf = (byKind: ByKind): number => Object.values(byKind).reduce((a, b) => a + (b ?? 0), 0);

interface DonutProps {
  byKind: ByKind;
  size: number;
  centre?: string;
  caption?: string;
}

export function KindDonut({ byKind, size, centre, caption }: DonutProps): React.ReactElement {
  const total = totalOf(byKind);
  const radius = size / 2 - 8;
  const width = Math.max(10, Math.floor(size / 7));
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const rings = shownKinds(byKind).map((k) => {
    const length = (circumference * k.pts) / total;
    const ring = (
      <circle
        key={k.key}
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        style={{ stroke: k.colour }}
        strokeWidth={width}
        strokeDasharray={`${Math.max(0, length - 1.5)} ${circumference}`}
        strokeDashoffset={-offset}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      >
        <title>{`${k.label}: ${Math.round(k.pts).toLocaleString()} points`}</title>
      </circle>
    );
    offset += length;
    return ring;
  });
  return (
    <span className="relative inline-block shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Points by kind">
        {rings}
      </svg>
      {centre && (
        <span className="absolute inset-0 grid place-content-center text-center">
          <span className="font-rs-bold text-xl leading-none">{centre}</span>
          <span className="text-xs text-muted-foreground">{caption}</span>
        </span>
      )}
    </span>
  );
}

export function KindLegend({ byKind, compact = false }: { byKind: ByKind; compact?: boolean }): React.ReactElement {
  const total = totalOf(byKind);
  if (compact) {
    return (
      <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
        {shownKinds(byKind).map((k) => (
          <span key={k.key} className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-sm" style={{ background: k.colour }} />
            {k.label} {percentOf(k.pts, total)}%
          </span>
        ))}
      </div>
    );
  }
  return (
    <ul className="min-w-48 flex-1 space-y-1 text-sm">
      {shownKinds(byKind).map((k) => (
        <li key={k.key} className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm shrink-0" style={{ background: k.colour }} />
          <span className="text-muted-foreground">{k.label}</span>
          <span className="ml-auto font-mono tabular-nums">{Math.round(k.pts).toLocaleString()}</span>
          <span className="w-10 text-right text-xs text-muted-foreground tabular-nums">{percentOf(k.pts, total)}%</span>
        </li>
      ))}
    </ul>
  );
}

export function KindBar({ byKind, height = "h-2.5" }: { byKind: ByKind; height?: string }): React.ReactElement {
  const total = totalOf(byKind);
  return (
    <span className={`flex w-full overflow-hidden rounded-sm bg-muted ${height}`} role="img" aria-label="Points by kind">
      {shownKinds(byKind).map((k) => (
        <span
          key={k.key}
          className="h-full"
          style={{ width: `${percentOf(k.pts * 100, total) / 100}%`, background: k.colour }}
          title={`${k.label}: ${Math.round(k.pts).toLocaleString()} points`}
        />
      ))}
    </span>
  );
}

export function KindDots({ byKind }: { byKind: ByKind }): React.ReactElement {
  return (
    <span className="flex gap-0.5">
      {shownKinds(byKind).map((k) => (
        <span key={k.key} className="h-2 w-2 rounded-full shrink-0" style={{ background: k.colour }} title={k.label} />
      ))}
    </span>
  );
}
