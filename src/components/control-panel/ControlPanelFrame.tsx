import { useEffect, useRef, useState } from "react";
import { Link, Navigate } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { LavaPage } from "@/components/lava/LavaPage";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useAuth } from "@/context/AuthContext";
import { usePermissions } from "@/context/PermissionsContext";
import { useEffectiveRoles } from "@/context/ViewAsContext";
import { findScrollParent } from "@/lib/scroll";
import { readableGroups, type ConfigPage, type PanelGroup } from "./pages";

const GroupedLinks = ({ groups, onOpen }: { groups: PanelGroup[]; onOpen?: () => void }): React.ReactElement => (
  <>{groups.map(({ name, pages }) => <section key={name}><h2>{name}</h2>{pages.map((page) => <Link key={page.id} to="/control-panel/$pageId" params={{ pageId: page.id }} onClick={onOpen}>{page.label}</Link>)}</section>)}</>
);

/** The open page. It starts at its top. */
function PageBody({ page: { Component } }: { page: ConfigPage }): React.ReactElement {
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => { findScrollParent(body.current)?.scrollTo(0, 0); }, []);
  return <div ref={body} className="cp-body"><Component /></div>;
}

/** The Control Panel with all pages at the left. A phone opens them in a drawer. An address with no readable page goes to the first one. */
export function ControlPanelFrame({ pageId }: { pageId?: string }): React.ReactElement {
  const [isListed, setListed] = useState(false);
  const { user } = useAuth();
  const { hasPermission, loading } = usePermissions();
  const groups = readableGroups(hasPermission, useEffectiveRoles(user?.effective_roles ?? []));
  const pages = groups.flatMap((group) => group.pages);
  const active = pages.find((page) => page.id === pageId);
  if (!loading && !active && pages[0]) return <Navigate to="/control-panel/$pageId" params={{ pageId: pages[0].id }} replace />;
  return (
    <LavaPage name="members">
      <div className="lava-inner cp-shell">
        <nav className="cp-rail" aria-label="Control Panel pages"><p className="font-rs-bold">Control Panel</p><GroupedLinks groups={groups} /></nav>
        <button type="button" className="cp-drawer" onClick={() => setListed(true)}><Menu aria-hidden="true" />Control Panel pages</button>
        <Sheet open={isListed} onOpenChange={setListed}>
          <SheetContent side="left" className="w-72 gap-0 p-0">
            <SheetHeader className="border-b border-border"><SheetTitle>Control Panel</SheetTitle></SheetHeader>
            <nav className="cp-rail is-drawer" aria-label="Control Panel pages"><GroupedLinks groups={groups} onOpen={() => setListed(false)} /></nav>
          </SheetContent>
        </Sheet>
        {active ? <PageBody key={active.id} page={active} /> : <p className="fb-note">{loading ? "Loading..." : "No configuration pages available."}</p>}
      </div>
    </LavaPage>
  );
}
