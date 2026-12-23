import { ShareBar } from "./ShareBar";

interface RankStripProps {
  title: string;
  /** The ranks from the highest down. */
  order: string[];
  colors: Record<string, string>;
  counts: Record<string, number>;
  total: number;
  active: string | null;
  onChange: (rank: string | null) => void;
}

/** How the clan spreads over a set of ranks. A press on a rank filters the mountain and the table. */
export function RankStrip({ title, order, colors, counts, total, active, onChange }: RankStripProps): React.ReactElement {
  const held = order.filter((rank) => counts[rank]);
  return (
    <div>
      <h2 className="font-rs-bold">{title}</h2>
      <ShareBar parts={held.map((rank) => ({ label: rank, value: counts[rank]!, color: colors[rank]!, isFaint: active !== null && active !== rank }))} />
      <p className="ranking-strip">
        {[null, ...held].map((rank) => (
          <button key={rank ?? "all"} type="button" aria-pressed={rank === active} onClick={() => onChange(rank)}>
            {rank && <i style={{ background: colors[rank] }} />}
            {rank ?? "All"} <span className="text-muted-foreground">{rank ? counts[rank] : total}</span>
          </button>
        ))}
      </p>
    </div>
  );
}
