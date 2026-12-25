import { useEffect } from "react";
import { createRoute, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { LavaPage } from "@/components/lava/LavaPage";
import { SectionRail } from "@/components/layout/SectionRail";
import { useAuth } from "@/context/AuthContext";
import { hasSectionRail, STAFF_SECTION } from "@/lib/navigation";
import { rootRoute } from "../__root";

export const staffPortalLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/staff-portal",
  component: StaffPortalLayout,
});

/** The staff pages beside their rail. Staff Resources brings its own sidebar, so it keeps the page row instead. */
function StaffPortalLayout(): React.ReactElement | null {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    if (!loading && !user) void navigate({ to: "/login" });
  }, [loading, user, navigate]);

  if (loading || !user) return null;
  if (!hasSectionRail(pathname)) return <Outlet />;
  return (
    <LavaPage name="members">
      <div className="lava-inner mb-shell"><SectionRail section={STAFF_SECTION} title={STAFF_SECTION.label} /><div className="min-w-0"><Outlet /></div></div>
    </LavaPage>
  );
}
