import { useMemo, useState } from "react";
import { Gem, TrendingUp, Zap } from "lucide-react";
import { itemImageUrl } from "@/api/osrsAssets";
import { useItemNames } from "@/hooks/useItemNames";
import { bendOf, formatGp } from "@/lib/homeFigures";
import type { Achievement } from "@/types/members";
import { SlideTitle } from "./Slide";

const WIKI = "https://oldschool.runescape.wiki/images";

/** The first id of each item name. An item's noted and stacked forms have the same name and higher ids. */
function idsByName(names: Map<number, string>): Map<string, number> {
  const ids = new Map<string, number>();
  for (const [id, name] of names) if (!ids.has(name)) ids.set(name, id);
  return ids;
}

function DropImage({ id, label }: { id: number | undefined; label: string }): React.ReactElement {
  const [failed, setFailed] = useState(false);
  if (id === undefined || failed) return <Gem className="text-muted-foreground" />;
  return <img src={itemImageUrl(id)} alt={label} onError={() => setFailed(true)} />;
}

function DropRows({ drops }: { drops: Achievement[] }): React.ReactElement {
  const { data: names } = useItemNames();
  const ids = useMemo(() => idsByName(names ?? new Map<number, string>()), [names]);
  return (
    <ul className="home-drops">
      {drops.map((drop, i) => (
        <li key={i} style={{ "--bend": bendOf(i, drops.length) } as React.CSSProperties}>
          <div>
            <b className="lava-hot font-rs-bold text-3xl font-normal">{formatGp(drop.value)}</b>
            <span className="font-semibold">{drop.player}</span>
            <span className="text-muted-foreground">{drop.label}</span>
          </div>
          <span className="home-item" data-knot="pool"><DropImage key={ids.get(drop.label)} id={ids.get(drop.label)} label={drop.label} /></span>
        </li>
      ))}
    </ul>
  );
}

function skillIcon(label: string): string {
  return label === "Total Level" ? `${WIKI}/Stats_icon.png` : `${WIKI}/${label.replace(/ /g, "_")}_icon.png`;
}

function FeatIcon({ feat }: { feat: Achievement }): React.ReactElement {
  const [failed, setFailed] = useState(false);
  const Fallback = feat.type === "level" ? TrendingUp : Zap;
  if (failed) return <Fallback className="h-4 w-4" />;
  return <img src={skillIcon(feat.label)} alt={feat.label} className="h-5 w-5 shrink-0 object-contain" onError={() => setFailed(true)} />;
}

function FeatRows({ feats }: { feats: Achievement[] }): React.ReactElement {
  return (
    <ul className="divide-y divide-border">
      {feats.map((feat, i) => (
        <li key={i} className="grid grid-cols-achievement-row items-center gap-3 py-2.5 max-sm:grid-cols-icon-row">
          <span title={feat.type === "level" ? "Level up" : "XP milestone"} className="grid h-8 w-8 place-items-center rounded-lg bg-muted"><FeatIcon feat={feat} /></span>
          <span className="whitespace-nowrap font-semibold">{feat.player}</span>
          <span className="truncate text-muted-foreground max-sm:hidden">{feat.label}</span>
          <span className="whitespace-nowrap font-rs-bold">{feat.type === "level" ? `Level ${feat.value}` : `${formatGp(feat.value)} xp`}</span>
        </li>
      ))}
    </ul>
  );
}

interface AchievementsSectionProps {
  achievements: Achievement[];
  isLoading: boolean;
}

/** The clan's newest drops by value along the stream, then its newest levels and XP milestones. */
export function AchievementsSection({ achievements, isLoading }: AchievementsSectionProps): React.ReactElement {
  const drops = achievements.filter(({ type }) => type === "drop").sort((a, b) => b.value - a.value);
  const feats = achievements.filter(({ type }) => type !== "drop");
  return (
    <>
      <section>
        <SlideTitle>Recent achievements</SlideTitle>
        {isLoading && <p className="text-muted-foreground">Loading...</p>}
        {!isLoading && achievements.length === 0 && <p className="text-muted-foreground">No recent achievements yet.</p>}
        <DropRows drops={drops} />
      </section>
      {feats.length > 0 && <section className="home-over"><FeatRows feats={feats} /></section>}
    </>
  );
}
