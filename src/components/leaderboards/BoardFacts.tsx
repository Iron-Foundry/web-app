import type { Fact } from "@/lib/leaderboards/boardKinds";

/** The headline figures of a board. */
export function BoardFacts({ facts }: { facts: Fact[] }): React.ReactElement {
  return (
    <dl className="board-facts">
      {facts.map(({ value, label }) => (
        <div key={label} className="flex flex-col-reverse justify-end">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="font-rs-bold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
