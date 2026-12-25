import { useEffect, useState } from "react";
import { Slide } from "@/components/home/Slide";
import { LavaStream } from "@/components/lava/LavaStream";
import { API_URL, getAuthToken } from "@/context/AuthContext";
import { STAFF, type StaffMember, type StaffSection } from "@/lib/staffRoster";
import { cn } from "@/lib/utils";
import { HotTitle } from "@/components/lava/HotTitle";

/** Tiles in one row of each team, wide and on a phone. The first teams have the largest tiles. */
const ROWS = [{ wide: 3, phone: 2 }, { wide: 4, phone: 2 }];
const OTHER_ROW = { wide: 6, phone: 3 };

function useAvatar(discordId: string | undefined): string | null {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    if (!discordId) return;
    const token = getAuthToken();
    let isGone = false;
    fetch(`${API_URL}/members/${discordId}/avatar`, { headers: token ? { Authorization: `Bearer ${token}` } : {} })
      .then((r) => (r.ok ? (r.json() as Promise<{ avatar_url: string }>) : Promise.reject(new Error(`${r.status}`))))
      .then((data) => { if (!isGone) setSrc(data.avatar_url.replace("size=1024", "size=512")); }, () => {});
    return () => { isGone = true; };
  }, [discordId]);
  return src;
}

function MemberTile({ name, position, discordId }: StaffMember): React.ReactElement {
  const avatar = useAvatar(discordId);
  return (
    <li className="staff-tile">
      {avatar ? <img src={avatar} alt={`${name} avatar`} /> : <span className="staff-letter font-rs-bold" aria-hidden="true"><i className="lava-hot">{name.slice(0, 1).toUpperCase()}</i></span>}
      <div><b className="font-rs-bold">{name}</b>{position?.map((one) => <span key={one}>{one}</span>)}</div>
    </li>
  );
}

/** The cells the members leave free in the last row, so that the opening fills the wall to a full block. */
const freeCells = (members: number, row: number): number => row - (members % row);

function TeamWall({ team: { title, icon, members }, index }: { team: StaffSection; index: number }): React.ReactElement {
  const { wide, phone } = ROWS[index] ?? OTHER_ROW;
  const cells = { "--row": wide, "--open": freeCells(members.length, wide), "--row-phone": phone, "--open-phone": freeCells(members.length, phone) } as React.CSSProperties;
  return (
    <section aria-label={title}>
      <Slide>
        <ul className={cn("staff-wall", index % 2 === 0 && "is-right")} style={cells}>
          <li className="staff-open">
            <span className="staff-emblem" data-knot="pool"><img src={icon} alt={`${title} emblem`} /></span>
            <h2 className="font-rs-bold">{title}</h2>
          </li>
          {members.map((one) => <MemberTile key={one.name} {...one} />)}
        </ul>
      </Slide>
    </section>
  );
}

/** The avatar wall. The stream of Home runs behind it, and shows through one opening for each team, where the emblem stands. */
export function StaffWall(): React.ReactElement {
  return (
    <div className="lava-page home-page info is-staff">
      <LavaStream />
      <div className="lava-inner">
        <header className="info-head"><HotTitle words={["Our", "Team"]} /><p className="info-lede">The team keeping Iron Foundry running.</p></header>
        <div className="staff-teams">{STAFF.map((team, i) => <TeamWall key={team.title} team={team} index={i} />)}</div>
      </div>
    </div>
  );
}
