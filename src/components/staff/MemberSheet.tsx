import { AreaNote } from "@/components/members/AreaHead";
import { useAuth } from "@/context/AuthContext";
import { useStaffCall } from "@/hooks/useStaffCall";
import { getDisplayRank, highestRoleDisplay } from "@/lib/ranks";
import { Details, type Fact } from "./PortalParts";
import { dayOf, SOURCE_LABELS, type MemberDetail } from "./portalTypes";
import { RsnCell } from "./RsnCell";

function gpOf(value: number): string {
  if (value >= 1e9) return `${(value / 1e9).toFixed(1)}B`;
  if (value >= 1e6) return `${(value / 1e6).toFixed(1)}M`;
  return value >= 1e3 ? `${Math.round(value / 1e3)}K` : value.toLocaleString();
}

const day = (iso: string | null): string | null => (iso ? dayOf(iso) : null);

function sectionsOf(member: MemberDetail): { title: string; facts: Fact[] }[] {
  const { ranking, referral_source: source } = member;
  return [
    { title: "OSRS Stats", facts: [
      { label: "Total Loot", value: gpOf(member.total_loot_value) }, { label: "Clan Donated", value: gpOf(member.clan_donated) }, { label: "Collection Log", value: `${member.collection_log_slots} slots` }, { label: "Log Peak", value: member.collection_log_slots_max ? `${member.collection_log_slots_max} slots` : null },
      { label: "Tickets Opened", value: member.ticket_count }, { label: "Joined", value: day(member.join_date ?? member.created_at) }, { label: "Account Created", value: day(member.created_at) }, { label: "Last Updated", value: day(member.updated_at) },
    ] },
    ...(ranking ? [{ title: "WOM Ranking", facts: [{ label: "Rank", value: ranking.rank }, { label: "Total Points", value: ranking.points.toLocaleString() }, { label: "Boss Points", value: ranking.boss_points.toLocaleString() }, { label: "Skill Points", value: ranking.skill_points.toLocaleString() }, { label: "Updated", value: day(ranking.updated_at) }] }] : []),
    { title: "Referral", facts: [
      { label: "How they found us", value: source ? (SOURCE_LABELS[source] ?? source) : null },
      ...(source === "recruited_by" || source === "other" ? [{ label: source === "recruited_by" ? "Recruited by" : "Detail", value: member.referral_detail }] : []),
    ] },
    { title: "API Key", facts: [{ label: "Status", value: <span className={`ar-state is-${member.key_is_active ? "open" : "closed"}`}>{member.key_is_active ? "Active" : "Inactive"}</span> }, { label: "Created", value: day(member.key_created_at) }, { label: "Expires", value: day(member.key_expires_at) }] },
    ...(member.temp_vc_lock_status || member.temp_vc_member_limit || member.temp_vc_bitrate ? [{ title: "Temp VC Settings", facts: [{ label: "Lock Status", value: member.temp_vc_lock_status }, { label: "Member Limit", value: member.temp_vc_member_limit }, { label: "Bitrate", value: member.temp_vc_bitrate ? `${member.temp_vc_bitrate} kbps` : null }] }] : []),
  ];
}

/** All that staff can see of one member, with the controls to change the RSN. */
export function MemberSheet({ id, onRsn }: { id: string; onRsn: (id: string, rsn: string | null) => void }): React.ReactElement {
  const { user } = useAuth();
  const [member, change] = useStaffCall<MemberDetail>(`/staff/members/${id}`);
  if (typeof member === "string") return <AreaNote>{member === "loading" ? "Loading..." : "No data."}</AreaNote>;
  const role = highestRoleDisplay(member.discord_roles, user?.role_labels ?? {});
  const marks = [getDisplayRank(member.clan_rank), role, member.stats_opt_out && "Stats opt-out", member.hide_presence_notifications && "Hide notifications"].filter(Boolean);
  return (
    <div className="sf-sheet">
      <div className="sf-who">
        {member.discord_avatar_url && <img src={member.discord_avatar_url} alt={`${member.discord_username} avatar`} />}
        <div><p>{member.discord_username}</p><p className="fb-meta"><span>{member.discord_user_id}</span></p><p className="fb-meta">{[...new Set(marks)].map((mark) => <span key={String(mark)}>{mark}</span>)}</p></div>
      </div>
      <section><h3>RSN</h3><RsnCell memberId={id} rsn={member.rsn} onSaved={(_, rsn) => { change((now) => ({ ...now, rsn })); onRsn(id, rsn); }} /></section>
      {sectionsOf(member).map(({ title, facts }) => <section key={title}><h3>{title}</h3><Details facts={facts} /></section>)}
      {member.badges.length > 0 && <section><h3>Badges</h3><p className="fb-meta">{member.badges.map((badge) => <b key={badge.badge_id} title={badge.description || badge.name} style={{ color: badge.color }}>{badge.icon && `${badge.icon} `}{badge.name}</b>)}</p></section>}
    </div>
  );
}
