import type { ReactNode } from "react";

export interface Fact {
  label: string;
  value: ReactNode;
}

export const Facts = ({ facts }: { facts: Fact[] }): React.ReactElement => <dl className="mb-facts">{facts.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd className="font-rs-bold">{value}</dd></div>)}</dl>;
/** Small facts of one member or ticket. A fact without a value shows a dash. */
export const Details = ({ facts }: { facts: Fact[] }): React.ReactElement => <dl className="sf-details">{facts.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value ?? "-"}</dd></div>)}</dl>;

interface BarsProps {
  bars: { key: string; label: string; count: number }[];
  /** With this, each bar is a button that picks its key. */
  onPick?: (key: string) => void;
  picked?: string;
}

/** Horizontal bars on one scale, each with its name and its count. */
export function Bars({ bars, onPick, picked }: BarsProps): React.ReactElement {
  const most = Math.max(1, ...bars.map(({ count }) => count));
  return (
    <ul className="sf-bars">
      {bars.map(({ key, label, count }) => {
        const bar = <><span>{label}</span><b className="tabular-nums">{count}</b><i><i style={{ width: `${(count / most) * 100}%` }} /></i></>;
        return <li key={key} data-open={key === picked || undefined}>{onPick ? <button type="button" aria-pressed={key === picked} onClick={() => onPick(key)}>{bar}</button> : <div>{bar}</div>}</li>;
      })}
    </ul>
  );
}
