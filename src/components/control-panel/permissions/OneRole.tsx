import { useState } from "react";
import { ArrowLeft, Check } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { getPageRegistry } from "@/lib/permissions";
import type { RegisteredPage } from "@/types/permissions";
import { LongList, type Line } from "../LongList";
import { ACTIONS, type Grants, type PageGroup, type Role } from "./usePermissionSettings";

interface PagesProps { groups: PageGroup[]; row: (page: RegisteredPage) => Line; isSearch: boolean }

const Heads = (): React.ReactElement => <div className="cp-right is-head"><span>Page</span>{ACTIONS.map((action) => <span key={action}>{action}</span>)}</div>;

/** The groups as words over the list. The list holds the pages of one group, and a search covers all of them. */
function OneGroup({ groups, row, isSearch }: PagesProps): React.ReactElement {
  const [picked, setPicked] = useState(groups[0]![0]);
  const group = groups.find(([name]) => name === picked) ?? groups[0]!;
  const shown = isSearch ? groups.flatMap(([, pages]) => pages) : group[1];
  return (
    <>
      {!isSearch && <div className="cp-words">{groups.map((one) => <button key={one[0]} type="button" aria-pressed={one === group} onClick={() => setPicked(one[0])}>{one[0]} {one[1].length}</button>)}</div>}
      <LongList size={43} head={<Heads />} lines={shown.map(row)} />
    </>
  );
}

/** The roles at the left. At the right, what the open role may do on each page, in a list that ends at the fold. */
export function OneRole({ grants: { roles, has, flip, bypass, flipBypass }, groups, isSearch }: { grants: Grants; groups: PageGroup[]; isSearch: boolean }): React.ReactElement {
  const [open, setOpen] = useState<string | null>(null);
  const role = roles.find((one) => one.id === open) ?? roles.find((one) => !bypass.includes(one.id)) ?? roles[0]!;
  const all = getPageRegistry();
  const note = ({ id }: Role): string => (bypass.includes(id) ? "Admin bypass" : `Reads ${all.filter((page) => has(page.id, "read", id)).length} of ${all.length}`);
  const row = (page: RegisteredPage): Line => ({
    key: page.id,
    body: (
      <div className="cp-right">
        <p title={page.description}><b>{page.label}</b><span>{page.description}</span></p>
        {ACTIONS.map((action) => {
          const isGranted = has(page.id, action, role.id);
          return <button key={action} type="button" className="cp-grant" aria-pressed={isGranted} aria-label={`${action} ${page.label}`} onClick={() => flip(page.id, action, role.id)}>{isGranted ? <Check aria-hidden="true" /> : "-"}</button>;
        })}
      </div>
    ),
  });
  return (
    <div className="cp-roles" data-detail={open ? "" : undefined}>
      <div className="cp-lines"><LongList size={48} openKey={open} lines={roles.map((one) => ({ key: one.id, body: <button type="button" aria-current={one === role ? "true" : undefined} onClick={() => setOpen(one.id)}><b>{one.label}</b><span>{note(one)}</span></button> }))} /></div>
      <section aria-label={role.label}>
        <button type="button" className="cp-back" onClick={() => setOpen(null)}><ArrowLeft aria-hidden="true" />All roles</button>
        <h2>{role.label}</h2>
        <label className="cp-bypass"><Checkbox checked={bypass.includes(role.id)} onCheckedChange={() => flipBypass(role.id)} /><span>Admin bypass: read and manage all pages</span></label>
        {!bypass.includes(role.id) && groups.length > 0 && <OneGroup key={role.id} groups={groups} isSearch={isSearch} row={row} />}
      </section>
    </div>
  );
}
