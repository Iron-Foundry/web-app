import { useState } from "react";
import { Link } from "@tanstack/react-router";
import type { LinkedAccount } from "@/api/accounts";
import { profileFacts } from "@/components/members/memberFacts";
import { AccountSwitch } from "@/components/profile/AccountSwitch";
import { YearlyGoalsCard } from "@/components/profile/YearlyGoalsCard";
import { useMySnapshot } from "@/hooks/useMemberDashboard";
import { levelFromXp, skillIconUrl, SKILLS } from "@/lib/osrs";
import { INGAME_TO_DISPLAY, ROLE_BADGE_CLASS } from "@/lib/ranks";
import type { PlayerSnapshot } from "@/types/members";
import { metricIconUrl } from "@/lib/metricIcons";
import { PoolFrame } from "./PoolFrame";
import { Badges, Note, Section } from "./Section";
import type { Member } from "@/hooks/useMember";

const metricName = (metric: string): string => metric.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
const topOf = (values: Record<string, number>, count: number): [string, number][] =>
  Object.entries(values).filter(([key, value]) => key !== "overall" && value > 0).toSorted(([, a], [, b]) => b - a).slice(0, count);

function shortXp(xp: number): string {
  if (xp >= 1e9) return `${(xp / 1e9).toFixed(2)}B`;
  return xp >= 1e6 ? `${(xp / 1e6).toFixed(1)}M` : xp.toLocaleString();
}
const efficiency = (hours: number | null): string => hours?.toLocaleString(undefined, { maximumFractionDigits: 1 }) ?? "-";

function Skills({ accounts }: { accounts: LinkedAccount[] }): React.ReactElement | null {
  const [rsn, setRsn] = useState(() => (accounts.find((one) => one.is_primary) ?? accounts[0])!.rsn);
  const { data: snapshot } = useMySnapshot(rsn);
  if (!snapshot) return null;
  const levels = SKILLS.map((skill) => ({ ...skill, xp: snapshot.skills[skill.key] ?? 0, level: levelFromXp(snapshot.skills[skill.key] ?? 0) }));
  return (
    <Section title="Skills" aside={<span className="mb-total">Total <b className="font-rs-bold">{levels.reduce((sum, { level }) => sum + level, 0).toLocaleString()}</b></span>}>
      <AccountSwitch accounts={accounts} selected={rsn} onSelect={setRsn} />
      <ul className="mb-skills">{levels.map(({ key, label, wikiSlug, xp, level }) => <li key={key} title={`${label}: ${xp.toLocaleString()} XP`} data-max={level === 99 || undefined}><img src={skillIconUrl(wikiSlug)} alt={label} width={25} height={25} /><b className="font-rs-bold">{level}</b></li>)}</ul>
    </Section>
  );
}

const Tops = ({ title, rows }: { title: string; rows: [string, string][] }): React.ReactElement | null =>
  rows.length ? <><h3>{title}</h3><ul className="mb-lines">{rows.map(([metric, text]) => <li key={metric}><img src={metricIconUrl(metric)} alt="Hiscore icon" width={25} height={25} /><span>{metricName(metric)}</span><b className="font-rs-bold">{text}</b></li>)}</ul></> : null;

/** The WOM figures of one account. A snapshot without any figure shows nothing. */
export function WomStats({ snapshot }: { snapshot: PlayerSnapshot }): React.ReactElement | null {
  if (snapshot.ehp === null && snapshot.ehb === null && !topOf(snapshot.skills, 1).length && !topOf(snapshot.bosses, 1).length) return null;
  const overall = snapshot.skills.overall ?? 0;
  return (
    <Section title="WOM Stats">
      <dl className="mb-small">
        {overall > 0 && <div><dt>Overall XP</dt><dd className="font-rs-bold">{shortXp(overall)}</dd></div>}
        <div><dt>Ironman EHP</dt><dd className="font-rs-bold">{efficiency(snapshot.ehp)}</dd></div>
        <div><dt>Ironman EHB</dt><dd className="font-rs-bold">{efficiency(snapshot.ehb)}</dd></div>
      </dl>
      <Tops title="Top Skills" rows={topOf(snapshot.skills, 3).map(([key, xp]) => [key, shortXp(xp)])} />
      <Tops title="Top Bosses" rows={topOf(snapshot.bosses, 5).map(([key, kc]) => [key, `${kc.toLocaleString()} kc`])} />
    </Section>
  );
}

function Accounts({ member: { accounts, rankings } }: { member: Member }): React.ReactElement {
  return (
    <Section title="Linked Accounts" aside={<Link to="/members/settings" className="mb-link">Manage</Link>}>
      {accounts.length ? (
        <ul className="mb-lines">
          {accounts.map(({ id, rsn, is_primary }) => {
            const rank = rankings.find((one) => one.rsn.toLowerCase() === rsn.toLowerCase());
            return (
              <li key={id}>
                <span>{rsn}{is_primary && <small> primary</small>}{rank?.points != null && <small className="block">{rank.points.toLocaleString()} pts{rank.boss_points != null && `, ${rank.boss_points.toLocaleString()} boss`}</small>}</span>
                {rank?.rank && <small>{rank.rank}</small>}
              </li>
            );
          })}
        </ul>
      ) : <Note>No accounts linked. <Link to="/members/settings" className="underline">Link an RSN in Settings</Link></Note>}
    </Section>
  );
}

/** The goals of the member, with their skills, WOM figures, accounts and badges. */
export function Profile({ member }: { member: Member }): React.ReactElement {
  const { user, topRole, rankings, accounts, badges, stats } = member;
  const { data: snapshot } = useMySnapshot(user.rsn);
  const rank = user.clan_rank ? (INGAME_TO_DISPLAY[user.clan_rank] ?? user.clan_rank) : null;
  const head = (
    <>
      <h1 className="font-rs-bold"><span className="lava-hot">{user.rsn ?? user.username}</span></h1>
      <p className="mb-role"><span>{user.username}</span>{topRole && topRole in ROLE_BADGE_CLASS && <span className={ROLE_BADGE_CLASS[topRole]}>{topRole}</span>}{rank && <span>{rank}</span>}</p>
      <p className="mb-notice">Work in progress - goal tracking is still being developed.</p>
    </>
  );
  const hasAccounts = accounts.length > 0;
  return (
    <PoolFrame
      member={member} head={head} facts={profileFacts(stats, rankings.find((one) => one.is_primary))}
      lead={hasAccounts && <div className="mb-goals"><YearlyGoalsCard accounts={accounts} /></div>}
      sides={[
        hasAccounts && <Skills key="skills" accounts={accounts} />,
        snapshot && <WomStats key="wom" snapshot={snapshot} />,
        <Accounts key="accounts" member={member} />,
        badges.length > 0 && <Badges key="badges" badges={badges} />,
      ]}
    />
  );
}
