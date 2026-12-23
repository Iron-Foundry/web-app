import { formatNumber } from "@/lib/leaderboards/recordValues";

export interface BarPart {
  label: string;
  value: number;
  color: string;
  isFaint?: boolean;
}

/** One bar split into parts. A part names itself and its value on hover. */
export function ShareBar({ parts }: { parts: BarPart[] }): React.ReactElement {
  const whole = parts.reduce((sum, { value }) => sum + value, 0);
  return (
    <div className="ranking-bar">
      {parts.map(({ label, value, color, isFaint }) => (
        <i key={label} title={`${label}: ${formatNumber(value)}`} style={{ width: `${(value / whole) * 100}%`, background: color, opacity: isFaint ? 0.25 : 1 }} />
      ))}
    </div>
  );
}
