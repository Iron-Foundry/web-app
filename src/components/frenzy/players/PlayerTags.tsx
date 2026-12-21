import sapphireImg from "@/assets/renders/Sapphire256.apng";
import emeraldImg from "@/assets/renders/Emerald256.apng";
import rubyImg from "@/assets/renders/Ruby256.apng";
import diamondImg from "@/assets/renders/Diamond256.apng";
import dragonstoneImg from "@/assets/renders/Dragonstone256.apng";
import onyxImg from "@/assets/renders/Onyx256.apng";
import zenyteImg from "@/assets/renders/Zenyte256.apng";
import { isGem, rankName } from "@/lib/frenzyPlayerCards";

const RANK_ART: Record<string, { img: string; tone: string }> = {
  sapphire: { img: sapphireImg, tone: "text-mk-blue" },
  emerald: { img: emeraldImg, tone: "text-mk-green" },
  ruby: { img: rubyImg, tone: "text-mk-red" },
  diamond: { img: diamondImg, tone: "text-mk-teal" },
  dragonstone: { img: dragonstoneImg, tone: "text-mk-purple" },
  onyx: { img: onyxImg, tone: "text-mk-onyx" },
  zenyte: { img: zenyteImg, tone: "text-mk-orange" },
};

export function TeamTag({ name, colour }: { name: string; colour: string }): React.ReactElement {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm" style={{ color: colour }}>
      <span className="h-2.5 w-2.5 rounded-sm" style={{ background: colour }} />
      {name}
    </span>
  );
}

/** The clan rank with its gem; a rank that is unknown or not a gem wears the Zenyte gear. */
export function RankTag({ rank }: { rank: string | null }): React.ReactElement {
  const art = rank && isGem(rank) ? RANK_ART[rank] : undefined;
  if (rank && art) {
    return (
      <span className={`inline-flex items-center gap-1 text-sm font-medium ${art.tone}`}>
        <img src={art.img} alt={`${rankName(rank)} rank`} className="h-5 w-5 object-contain" />
        {rankName(rank)}
      </span>
    );
  }
  return <span className="text-sm text-muted-foreground">{rank ? rankName(rank) : "Rank unknown"} · Zenyte gear</span>;
}
