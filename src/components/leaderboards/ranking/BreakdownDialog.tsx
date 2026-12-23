import type { LeaderboardModels } from "@/api/reference";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { usePlayerBreakdown } from "@/hooks/useLeaderboards";
import { bossArt } from "@/lib/leaderboards/bossArt";
import type { RankedMember } from "@/lib/leaderboards/ranking";
import { formatNumber, keyWords } from "@/lib/leaderboards/recordValues";
import { skillSpriteUrl } from "@/lib/skillSprites";
import type { PlayerBreakdown } from "@/types/leaderboard";
import { BreakdownTable, SubjectName } from "./BreakdownTable";

const bonus = (value: number): string => (value > 0 ? `+${formatNumber(value)}` : "-");

function Breakdown({ breakdown, models }: { breakdown: PlayerBreakdown; models: LeaderboardModels | undefined }): React.ReactElement {
  const { bosses, skills, prestige, boss_points, skill_points, base_points, prestige_multiplier, total_points } = breakdown;
  const boss = (key: string): React.ReactElement => <SubjectName image={bossArt(key, models).still} name={keyWords(key)} />;
  const unlocks = prestige.filter(({ active }) => active);
  return (
    <>
      <p>
        {formatNumber(boss_points)} PvM + {formatNumber(skill_points)} Skilling
        {prestige_multiplier > 1 && ` = ${formatNumber(base_points)} x ${prestige_multiplier.toFixed(4)}`} ={" "}
        <b className="lava-hot inline-block font-rs-bold font-normal">{formatNumber(total_points)}</b>
      </p>
      {unlocks.length > 0 && (
        <section>
          <h3 className="font-rs-bold">Prestige unlocks</h3>
          <ul>
            {unlocks.map(({ boss_name, multiplier }) => <li key={boss_name}>{boss(boss_name)}<b className="font-rs-bold font-normal">{multiplier.toFixed(2)}x</b></li>)}
          </ul>
        </section>
      )}
      <BreakdownTable
        title="PvM" heads={["Boss", "KC", "First kill", "KC points", "Total"]}
        rows={bosses.map((b) => ({ key: b.name, subject: boss(b.name), values: [formatNumber(b.kc), bonus(b.first_kill_bonus), formatNumber(b.kc_points), formatNumber(b.points)] }))}
      />
      <BreakdownTable
        title="Skilling" heads={["Skill", "XP", "XP points", "99", "200M", "Total"]}
        rows={skills.map((s) => ({
          key: s.name, subject: <SubjectName image={skillSpriteUrl(s.name) || null} name={keyWords(s.name)} />,
          values: [formatNumber(s.xp), formatNumber(s.xp_points), bonus(s.milestone_99), bonus(s.milestone_200m), formatNumber(s.points)],
        }))}
      />
    </>
  );
}

interface BreakdownDialogProps {
  player: RankedMember;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  models: LeaderboardModels | undefined;
}

/** Where all points of a player come from. It loads when it opens. */
export function BreakdownDialog({ player, isOpen, onOpenChange, models }: BreakdownDialogProps): React.ReactElement {
  const { data: breakdown, isError } = usePlayerBreakdown(isOpen ? player.rsn : null);
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="board-dialog ranking-breakdown">
        <DialogTitle className="font-rs-bold text-4xl font-normal leading-none">{player.rsn}</DialogTitle>
        <DialogDescription>{player.rank}, {formatNumber(player.points)} points</DialogDescription>
        {breakdown ? <Breakdown breakdown={breakdown} models={models} /> : <p className="text-muted-foreground">{isError ? "The breakdown did not load." : "Loading..."}</p>}
      </DialogContent>
    </Dialog>
  );
}
