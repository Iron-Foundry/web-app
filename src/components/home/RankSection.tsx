import { Users } from "lucide-react";
import { useRankingStats } from "@/hooks/useLeaderboards";
import { bendOf, formatCount } from "@/lib/homeFigures";
import { GEM_IMAGE } from "@/lib/rankGems";
import { cn } from "@/lib/utils";
import { SlideTitle } from "./Slide";

const PROGRESSION_RANKS = [
  { name: "Achiever",    tone: "",               description: "Social rank for those who just want to hang out or haven't hit Sapphire requirements yet." },
  { name: "Sapphire",    tone: "text-mk-blue",   description: "Early-to-mid game PvM. Accounts nudging past the quest grind and into bossing." },
  { name: "Emerald",     tone: "text-mk-green",  description: "Mid game ready. Comfortable with gear-heavy bosses and dipping into ToA." },
  { name: "Ruby",        tone: "text-mk-red",    description: "Stepping into Chambers of Xeric and pushing invocations in Tombs of Amascut." },
  { name: "Diamond",     tone: "text-mk-teal",   description: "Geared and confident tackling most of what the game has to offer." },
  { name: "Dragonstone", tone: "text-mk-purple", description: "Proficient raider. Challenge Modes or pushing into Combat Achievements." },
  { name: "Onyx",        tone: "text-mk-onyx",   description: "Skilled and geared for anything the game throws at you." },
  { name: "Zenyte",      tone: "text-mk-orange", description: "Inferno, Colosseum, Grandmaster CAs. Our most prestigious rank." },
] as const;

/** The progression ranks from the lowest to the highest, with the accounts that hold each. */
export function RankSection(): React.ReactElement {
  const { data: stats } = useRankingStats();
  return (
    <section className="home-rank-section">
      <SlideTitle>Rank structure</SlideTitle>
      <ol className="home-ranks">
        {PROGRESSION_RANKS.map(({ name, tone, description }, i) => (
          <li key={name} style={{ "--bend": bendOf(i, PROGRESSION_RANKS.length) } as React.CSSProperties}>
            <span className="home-gem" data-knot="pool">
              {GEM_IMAGE[name] ? <img src={GEM_IMAGE[name]} alt={`${name} rank gem`} /> : <Users className="text-muted-foreground" />}
            </span>
            <div>
              <b className={cn("font-rs-bold text-3xl font-normal", tone)}>{name}</b>
              {stats && <span className="text-sm">{formatCount(stats.clan_rank_distribution[name] ?? 0)} accounts</span>}
              <p className="text-muted-foreground">{description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
