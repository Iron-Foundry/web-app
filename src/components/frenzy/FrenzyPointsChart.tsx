import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { ChartContainer } from "@/components/ui/chart";
import { FrenzyChartTooltip } from "./FrenzyChartTooltip";
import { playerColor, playerPointRows } from "@/lib/frenzyCharts";
import type { FrenzyTeamHistory } from "@/types/frenzy";

interface Props {
  history: FrenzyTeamHistory;
}

const TOOLTIP_PLAYERS = 10;

/** Each player's points over time, one line a player. */
export function FrenzyPointsChart({ history }: Props) {
  if (history.series.length === 0) {
    return <p className="text-sm text-muted-foreground text-center py-8">No approved submissions yet.</p>;
  }
  const { players, rows } = playerPointRows(history.series);

  return (
    <ChartContainer config={{}} className="h-[260px] w-full">
      <LineChart data={rows} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="time" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
        <YAxis tickLine={false} axisLine={false} width={48} tickFormatter={(v: number) => v.toLocaleString()} tick={{ fontSize: 11 }} />
        <Tooltip content={<FrenzyChartTooltip limit={TOOLTIP_PLAYERS} />} />
        {players.map((rsn, i) => (
          <Line key={rsn} type="stepAfter" dataKey={rsn} stroke={playerColor(i)} strokeWidth={2} dot={false} activeDot={{ r: 3 }} isAnimationActive={false} />
        ))}
      </LineChart>
    </ChartContainer>
  );
}
