import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ActivityFeedSheet } from "@/components/members/ActivityFeedSheet";
import { CompetitionsSheet } from "@/components/members/CompetitionsSheet";
import { FALLBACK_META, FEED_META, FeedIcon, fmtFullDate, formatValue, timeAgo } from "@/components/members/feedHelpers";
import { dashboardFacts } from "@/components/members/memberFacts";
import { NameChangesSheet } from "@/components/members/NameChangesSheet";
import { useDashboardCompetitions, useMyFeed, useNameChanges } from "@/hooks/useMemberDashboard";
import { ROLE_BADGE_CLASS } from "@/lib/ranks";
import type { Competition } from "@/types/competitions";
import type { AccountRanking, FeedItem, NameChange } from "@/types/members";
import { metricIconUrl } from "@/lib/metricIcons";
import { timeLeft } from "@/lib/timeLeft";
import { PoolFrame } from "./PoolFrame";
import { Badges, Note, Section } from "./Section";
import type { Member } from "@/hooks/useMember";

const [FEED_LIMIT, COMP_LIMIT, NAME_LIMIT] = [10, 5, 5];
const STATUS: Record<Competition["status"], string> = { ongoing: "Live", upcoming: "Upcoming", finished: "Finished" };
const day = (iso: string): string => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const metricName = (metric: string): string => metric.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

function FeedLine({ item }: { item: FeedItem }): React.ReactElement {
  const meta = FEED_META[item.type] ?? FALLBACK_META;
  return (
    <li>
      <span className="mb-icon"><FeedIcon type={item.type} label={item.label} Fallback={meta.icon} className={`h-5 w-5 ${meta.color}`} /></span>
      <span className="mb-what"><b>{item.label}</b><span><em className={meta.color}>{meta.badge}</em>{item.detail && <span>{item.detail}</span>}{item.rsn && <span>{item.rsn}</span>}</span></span>
      <span className="mb-worth"><b className={`font-rs-bold ${meta.color}`}>{formatValue(item)}</b><time dateTime={item.timestamp} title={fmtFullDate(item.timestamp)}>{timeAgo(item.timestamp)}</time></span>
    </li>
  );
}

function Feed({ feed, hasRsn, isLoading, onAll }: { feed: FeedItem[]; hasRsn: boolean; isLoading: boolean; onAll: () => void }): React.ReactElement {
  const hidden = feed.length - FEED_LIMIT;
  const body = !hasRsn ? <Note>Link your RSN in <Link to="/members/settings" className="underline">Settings</Link> to see your activity feed.</Note>
    : isLoading ? <Note>Loading…</Note>
    : feed.length === 0 ? <Note>No activity recorded yet.</Note>
    : <ul className="mb-feed">{feed.slice(0, FEED_LIMIT).map((item) => <FeedLine key={`${item.timestamp}-${item.type}`} item={item} />)}</ul>;
  return <Section title="Your Activity Feed" more={hasRsn && hidden > 0 ? { label: `Show ${hidden} more events...`, onClick: onAll } : null}>{body}</Section>;
}

function CompetitionLine({ comp }: { comp: Competition }): React.ReactElement {
  return (
    <li>
      <img src={metricIconUrl(comp.metric)} alt={metricName(comp.metric)} width={25} height={25} loading="lazy" />
      <span className="mb-what">
        {comp.status === "finished" ? <b>{comp.title}</b> : <Link to="/competitions/$compId" params={{ compId: String(comp.id) }} search={{ tab: undefined }}><b>{comp.title}</b></Link>}
        <span><span>{metricName(comp.metric)}</span><span>{day(comp.startsAt)} - {day(comp.endsAt)}</span>{comp.participantCount > 0 && <span>{comp.participantCount} players</span>}{comp.competition_url && <a href={comp.competition_url} target="_blank" rel="noopener noreferrer">WOM</a>}</span>
      </span>
      <span className="mb-worth"><b className={`mb-comp is-${comp.status}`}>{STATUS[comp.status]}</b>{comp.status !== "finished" && <span>{comp.status === "ongoing" ? `${timeLeft(comp.endsAt)} left` : `in ${timeLeft(comp.startsAt)}`}</span>}</span>
    </li>
  );
}

function Competitions({ all, isLoading, onAll }: { all: Competition[]; isLoading: boolean; onAll: () => void }): React.ReactElement {
  const hidden = all.length - COMP_LIMIT;
  return (
    <Section title="Competitions" more={hidden > 0 ? { label: `Show ${hidden} more…`, onClick: onAll } : null}>
      {isLoading ? <Note>Loading…</Note> : all.length ? <ul className="mb-feed">{all.slice(0, COMP_LIMIT).map((comp) => <CompetitionLine key={comp.id} comp={comp} />)}</ul> : <Note>No competitions found.</Note>}
    </Section>
  );
}

function Ranks({ rankings }: { rankings: AccountRanking[] }): React.ReactElement {
  return (
    <Section title="Account Ranks">
      {rankings.length ? <ul className="mb-lines">{rankings.map(({ rsn, rank, points }) => <li key={rsn}><span>{rsn}</span><small>{rank ?? "No Rank"}</small>{points != null && <b className="font-rs-bold">{points.toLocaleString()}</b>}</li>)}</ul> : <Note>No accounts linked.</Note>}
    </Section>
  );
}

function NameChanges({ all, isLoading, onAll }: { all: NameChange[]; isLoading: boolean; onAll: () => void }): React.ReactElement {
  const hidden = all.length - NAME_LIMIT;
  return (
    <Section title="Name Changes" more={hidden > 0 ? { label: `Show ${hidden} more…`, onClick: onAll } : null}>
      {isLoading ? <Note>Loading…</Note> : all.length ? <ul className="mb-lines">{all.slice(0, NAME_LIMIT).map(({ old_name, new_name, resolved_at }) => <li key={`${old_name}-${new_name}`}><span><small>{old_name} → </small>{new_name}</span>{resolved_at && <small>{timeAgo(resolved_at)}</small>}</li>)}</ul> : <Note>No recent name changes.</Note>}
    </Section>
  );
}

/** The feed of the member, with their competitions, ranks, badges and the name changes of the clan. */
export function Dashboard({ member }: { member: Member }): React.ReactElement {
  const { user, topRole, rankings, badges, stats } = member;
  const { data: feed = [], isLoading: isFeedLoading } = useMyFeed(user.rsn);
  const { data: names = [], isLoading: areNamesLoading } = useNameChanges();
  const { data: comps = [], isLoading: areCompsLoading } = useDashboardCompetitions();
  const [sheet, setSheet] = useState<"feed" | "names" | "comps" | null>(null);
  const onOpenChange = (isOpen: boolean): void => { if (!isOpen) setSheet(null); };
  const head = (
    <>
      <h1 className="font-rs-bold"><span>Welcome,</span> <span className="lava-hot">{user.rsn ?? user.username}!</span></h1>
      {topRole && topRole in ROLE_BADGE_CLASS && <p className={`mb-role ${ROLE_BADGE_CLASS[topRole]}`}>{topRole}</p>}
      {!user.rsn && <p className="mb-notice">Link your RSN in <Link to="/members/settings" className="underline">Settings</Link> to unlock your activity feed.</p>}
    </>
  );
  return (
    <>
      <PoolFrame
        member={member} head={head} facts={dashboardFacts(user, stats, topRole)}
        lead={<Feed feed={feed} hasRsn={!!user.rsn} isLoading={isFeedLoading} onAll={() => setSheet("feed")} />}
        sides={[
          <Competitions key="comps" all={comps} isLoading={areCompsLoading} onAll={() => setSheet("comps")} />,
          <Ranks key="ranks" rankings={rankings} />,
          <Badges key="badges" badges={badges} />,
          <NameChanges key="names" all={names} isLoading={areNamesLoading} onAll={() => setSheet("names")} />,
        ]}
      />
      <ActivityFeedSheet open={sheet === "feed"} onOpenChange={onOpenChange} feed={feed} />
      <NameChangesSheet open={sheet === "names"} onOpenChange={onOpenChange} nameChanges={names} />
      <CompetitionsSheet open={sheet === "comps"} onOpenChange={onOpenChange} competitions={comps} />
    </>
  );
}
