import { formatCount, gpCounter } from "@/lib/homeFigures";
import { CountUp } from "./CountUp";

interface StatsSectionProps {
  members: number | null;
  totalXp: number | null;
  totalEhb: number | null;
  lootValue: number | null;
}

/** The four clan figures, beside the stream. */
export function StatsSection({ members, totalXp, totalEhb, lootValue }: StatsSectionProps): React.ReactElement {
  const figures = [
    { label: "Members", value: members, format: formatCount },
    { label: "Total XP", value: totalXp, format: gpCounter(totalXp ?? 0) },
    { label: "Total EHB", value: totalEhb, format: formatCount },
    { label: "Loot value", value: lootValue, format: gpCounter(lootValue ?? 0) },
  ];
  return (
    <section className="home-stats">
      <span className="home-bend" data-knot="" />
      <dl>
        {figures.map(({ label, value, format }) => (
          <div key={label} className="flex flex-col-reverse justify-end">
            <dt className="text-lg text-muted-foreground">{label}</dt>
            <dd className="home-figure lava-hot font-rs-bold"><CountUp value={value} format={format} /></dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
