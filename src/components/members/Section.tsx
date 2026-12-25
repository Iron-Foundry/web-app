import type { ReactNode } from "react";
import { BadgeHoverCard } from "@/components/badges/badgeHoverCard";
import type { PlayerBadge } from "@/types/members";

interface Props {
  title: string;
  /** A control or a figure at the right of the title. */
  aside?: ReactNode;
  more?: { label: string; onClick: () => void } | null;
  children: ReactNode;
}

/** A section with no box: its title, its content and the way to all of it. */
export function Section({ title, aside, more, children }: Props): React.ReactElement {
  return (
    <section className="mb-section">
      <header><h2 className="font-rs-bold">{title}</h2>{aside}</header>
      {children}
      {more && <button type="button" className="mb-more" onClick={more.onClick}>{more.label}</button>}
    </section>
  );
}

export const Note = ({ children }: { children: ReactNode }): React.ReactElement => <p className="mb-note">{children}</p>;

export function Badges({ badges }: { badges: PlayerBadge[] }): React.ReactElement {
  return (
    <Section title="Badges">
      {badges.length ? <div className="mb-badges">{badges.map((badge) => <BadgeHoverCard key={badge.id} badge={badge} className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium cursor-default" />)}</div> : <Note>No badges earned yet.</Note>}
    </Section>
  );
}
