import { useMemo, type ReactNode } from "react";
import { createForge } from "@/components/lava/forgeScene";
import type { Member } from "@/hooks/useMember";
import { useLeaderboardModels } from "@/hooks/useReference";
import { useStageScene } from "@/hooks/useStageScene";
import type { Fact } from "./memberFacts";
import { memberFigures, memberStage, type PoolFigure } from "./memberStage";

interface FrameProps {
  member: Member;
  /** The title and the lines under it. */
  head: ReactNode;
  facts: Fact[];
  /** The main section of the page. */
  lead: ReactNode;
  /** The other sections. The first one is the tallest. */
  sides: [ReactNode, ...ReactNode[]];
}

function Facts({ facts }: { facts: Fact[] }): React.ReactElement | null {
  if (!facts.length) return null;
  return <dl className="mb-facts">{facts.map(({ label, value, sub }) => <div key={label}><dt>{label}</dt><dd className="font-rs-bold">{value}{sub && <small>{sub}</small>}</dd></div>)}</dl>;
}

/** Up to three players on rocks in a lava pool, in the gear the leaderboards use. It takes no room when nothing can be drawn. */
export function Pool({ figures, label }: { figures: PoolFigure[]; label: string }): React.ReactElement {
  const { data: models, isPending } = useLeaderboardModels();
  const plan = useMemo(() => (models ? memberStage(figures, models.gear) : null), [figures, models]);
  const key = plan && [plan.lead, ...plan.others].map(({ url }) => url).join(" ");
  const { host, hasFailed } = useStageScene((box) => createForge(box, plan!, label), key);
  return <div className="mb-pool" hidden={hasFailed || (!isPending && !plan)}><div ref={host} className="absolute inset-0" /></div>;
}

/** All accounts on rocks in a lava pool beside the title, and the sections in rows under them. */
export function PoolFrame({ member, head, facts, lead, sides: [first, ...rest] }: FrameProps): React.ReactElement {
  const { user, topRole, rankings, isReady } = member;
  const figures = useMemo(() => memberFigures(rankings, user.clan_rank, topRole), [rankings, user.clan_rank, topRole]);
  return (
    <div className="mb is-pool">
      <header><div>{head}<Facts facts={facts} /></div>{isReady && <Pool figures={figures} label={`${user.rsn ?? user.username} in the gear of their rank`} />}</header>
      <div className="mb-pair"><div>{lead}</div><div>{first}</div></div>
      <div className="mb-three">{rest.map((side, i) => <div key={i}>{side}</div>)}</div>
    </div>
  );
}
