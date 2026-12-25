import { useMemo, useState } from "react";
import { VirtualLines } from "@/components/lists/VirtualLines";
import { AreaHead, AreaNote } from "@/components/members/AreaHead";
import { Section } from "@/components/members/Section";
import { Input } from "@/components/ui/input";
import { useStaffCall } from "@/hooks/useStaffCall";
import { Bars, Facts } from "./PortalParts";
import { dayOf, SOURCE_LABELS, type ReferralMember } from "./portalTypes";

const DUKE = { npc: 815, idle: 808, tall: 1.95, name: "Duke Horacio" };
const [ALL, NONE] = ["All", "Unanswered"];

interface Counts { total_members: number; open_tickets: number; total_tickets: number }
interface Stats { sources: { source: string | null; count: number }[]; recruiters: { name: string; count: number }[] }

const sourceOf = (source: string | null): string => (source ? (SOURCE_LABELS[source] ?? source) : NONE!);
/** Only a recruiter and another source carry a detail that a member wrote for it. */
const detailOf = ({ referral_source: source, referral_detail }: ReferralMember): string | null => (source === "recruited_by" || source === "other" ? referral_detail : null);
const hasText = (member: ReferralMember, text: string): boolean => [member.rsn, member.discord_username, member.referral_detail, sourceOf(member.referral_source)].some((part) => part?.toLowerCase().includes(text));

/** The members of one source, or of all, that hold the text. The recruited ones stand together per recruiter. */
export function referralRows(members: ReferralMember[], source: string, text: string): ReferralMember[] {
  const wanted = text.trim().toLowerCase();
  const rows = members.filter((one) => (source === ALL || (one.referral_source ?? NONE) === source) && (!wanted || hasText(one, wanted)));
  return source === "recruited_by" ? rows.toSorted((a, b) => (a.referral_detail ?? "").localeCompare(b.referral_detail ?? "")) : rows;
}

function Referrals({ members, source }: { members: ReferralMember[]; source: string }): React.ReactElement {
  const [text, setText] = useState("");
  const rows = useMemo(() => referralRows(members, source, text), [members, source, text]);
  const line = `sf-refer${source === ALL ? " is-all" : ""}`;
  const head = <div className={`${line} is-head`}><span>RSN</span><span>Discord</span>{source === ALL && <span>Source</span>}<span>{source === "recruited_by" ? "Recruited by" : "Detail"}</span><span>Joined</span></div>;
  return (
    <div className="sf-referrals">
      <Input aria-label="Search the members" placeholder="Search RSN, username, detail..." value={text} onChange={(e) => setText(e.target.value)} />
      {rows.length ? (
        <div className="vl-fill">
          <VirtualLines items={rows} keyOf={(one) => one.discord_user_id} size={35} head={head}>
            {(one) => {
              const joined = one.join_date ?? one.created_at;
              return <div className={line}><b>{one.rsn ?? "-"}</b><span>{one.discord_username}</span>{source === ALL && <span>{sourceOf(one.referral_source)}</span>}<span>{detailOf(one) ?? "-"}</span><span>{joined ? dayOf(joined) : "-"}</span></div>;
            }}
          </VirtualLines>
        </div>
      ) : <AreaNote>No entries found.</AreaNote>}
    </div>
  );
}

/** The counts of the clan, and how its members found it. A press on a source lists its members. */
export function Overview(): React.ReactElement {
  const [counts] = useStaffCall<Counts>("/staff/overview");
  const [stats] = useStaffCall<Stats>("/staff/referral-stats");
  const [members] = useStaffCall<ReferralMember[]>("/staff/referral-details");
  const [picked, setPicked] = useState(ALL!);
  return (
    <div className="ar sf">
      <AreaHead title="Staff Portal" lede="Internal tools for Iron Foundry staff." figure={DUKE} />
      {typeof counts === "object" && <Facts facts={[{ label: "Registered Members", value: counts.total_members.toLocaleString() }, { label: "Open Tickets", value: counts.open_tickets.toLocaleString() }, { label: "Total Tickets", value: counts.total_tickets.toLocaleString() }]} />}
      {(stats === "failed" || members === "failed") && <AreaNote>The list could not be loaded. Try again later.</AreaNote>}
      {typeof stats === "object" && Array.isArray(members) && (
        <div className="fb-reader">
          <div className="sf-stack">
            <Section title="How did you find us?"><Bars bars={[{ key: ALL!, label: ALL!, count: members.length }, ...stats.sources.map(({ source, count }) => ({ key: source ?? NONE!, label: sourceOf(source), count }))]} picked={picked} onPick={setPicked} /></Section>
            <Section title="Recruited by">{stats.recruiters.length ? <Bars bars={stats.recruiters.map(({ name, count }) => ({ key: name, label: name, count }))} /> : <AreaNote>No recruitment data yet.</AreaNote>}</Section>
          </div>
          <div className="sf-beside"><article className="fb-page is-always"><h2 className="font-rs-bold">{picked === ALL ? ALL : sourceOf(picked)}</h2><Referrals key={picked} members={members} source={picked} /></article></div>
        </div>
      )}
    </div>
  );
}
