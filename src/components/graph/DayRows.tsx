import { cn } from "@/lib/utils";
import type { Runner } from "./race";
import { dayGains, dayName, daysOf, short } from "./scales";

interface DayRowsProps {
  runners: Runner[];
  span: [number, number];
  format: (value: number) => string;
  who?: string;
}

/** A row for each player or team and a bar for each day, on one scale. */
export function DayRows({ runners, span, format, who = "Player" }: DayRowsProps): React.ReactElement {
  const days = daysOf(span);
  const gains = runners.map((runner) => dayGains(runner, days));
  const most = Math.max(1, ...gains.flat());
  return (
    <table className="day-rows">
      <thead><tr><th scope="col">{who}</th>{days.map(({ from }) => <th key={from} scope="col"><span className="max-sm:hidden">{dayName(from)}</span><span className="sm:hidden">{new Date(from).getDate()}</span></th>)}<th scope="col">Total</th></tr></thead>
      <tbody>
        {runners.map(({ name, row }, i) => {
          const top = Math.max(...gains[i]!);
          return (
            <tr key={name}>
              <th scope="row"><span className="font-rs-bold">{row.place}</span>{name}</th>
              {gains[i]!.map((gain, day) => (
                <td key={day} className={cn(gain === top && gain > 0 && "is-best")}>
                  {gain >= 0.5 && <><span>{short(gain)}</span><i style={{ height: `${(gain / most) * 100}%` }} /></>}
                </td>
              ))}
              <td className="font-rs-bold">+{format(row.gained)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
