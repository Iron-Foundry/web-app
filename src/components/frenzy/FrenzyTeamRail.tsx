import type { LucideIcon } from "lucide-react";

/** A rail icon: a lucide icon, or the URL of an OSRSClans sprite. */
export type RailIcon = LucideIcon | string;

export interface RailEntry {
  id: string;
  label: string;
  count?: string;
  group: RailGroup;
  icon?: RailIcon;
}

type RailGroup = "Plan" | "Items" | "Goals";
const GROUPS: RailGroup[] = ["Plan", "Items", "Goals"];

export function sectionId(label: string): string {
  return `frenzy-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

/** The entry's icon. An entry with no icon keeps an empty slot when `slot` is set, so the labels align. */
function EntryIcon({ entry, slot }: { entry: RailEntry; slot: boolean }): React.ReactElement | null {
  const { icon, label } = entry;
  if (typeof icon === "string") {
    return <img src={icon} alt={`${label} icon`} aria-hidden="true" className="h-4 w-4 shrink-0 object-contain" />;
  }
  if (icon) {
    const Icon = icon;
    return <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />;
  }
  return slot ? <span aria-hidden="true" className="h-4 w-4 shrink-0" /> : null;
}

function RailLink({ entry, slot }: { entry: RailEntry; slot: boolean }): React.ReactElement {
  return (
    <a href={`#${entry.id}`} className="flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground">
      <span className="flex min-w-0 items-center gap-2">
        <EntryIcon entry={entry} slot={slot} />
        {entry.label}
      </span>
      {entry.count && <span className="tabular-nums">{entry.count}</span>}
    </a>
  );
}

/** The section jump list: a sticky rail at lg widths, a scrolling tab row below. */
export function FrenzyTeamRail({ entries }: { entries: RailEntry[] }): React.ReactElement {
  const slot = entries.some((e) => e.icon);
  return (
    <>
      <nav aria-label="Team sections" className="hidden lg:block sticky top-4 self-start rounded-xl border bg-card p-2">
        {GROUPS.filter((group) => entries.some((e) => e.group === group)).map((group) => (
          <div key={group}>
            <p className="px-2.5 pt-2 pb-1 text-xs uppercase tracking-wider text-muted-foreground">{group}</p>
            {entries.filter((e) => e.group === group).map((e) => <RailLink key={e.id} entry={e} slot={slot} />)}
          </div>
        ))}
      </nav>
      <nav aria-label="Team sections" className="lg:hidden flex overflow-x-auto border-b border-border">
        {entries.map((e) => (
          <a key={e.id} href={`#${e.id}`} className="flex items-center gap-1.5 whitespace-nowrap px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground">
            <EntryIcon entry={e} slot={false} />
            {e.label}
          </a>
        ))}
      </nav>
    </>
  );
}
