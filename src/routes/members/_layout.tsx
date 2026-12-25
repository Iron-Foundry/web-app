import { useEffect } from "react";
import { createRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { LavaPage } from "@/components/lava/LavaPage";
import { SectionRail } from "@/components/layout/SectionRail";
import { MemberDashboardSkeleton } from "@/components/skeletons/MemberDashboardSkeleton";
import { useAuth } from "@/context/AuthContext";
import { MEMBERS_SECTION } from "@/lib/navigation";
import { rootRoute } from "../__root";

export const membersLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/members",
  component: MembersLayout,
});

function MembersLayout(): React.ReactElement | null {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) void navigate({ to: "/login" });
  }, [loading, user, navigate]);

  if (loading) return <MemberDashboardSkeleton />;
  if (!user) return null;
  return (
    <LavaPage name="members">
      <div className="lava-inner mb-shell"><SectionRail section={MEMBERS_SECTION} title={user.rsn ?? user.username} /><div className="min-w-0"><Outlet /></div></div>
    </LavaPage>
  );
}
