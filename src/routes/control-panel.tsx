import { createRoute, Navigate } from "@tanstack/react-router";
import { ControlPanelFrame } from "@/components/control-panel/ControlPanelFrame";
import { MemberDashboardSkeleton } from "@/components/skeletons/MemberDashboardSkeleton";
import { useAuth } from "@/context/AuthContext";
import { rootRoute } from "./__root";

export const controlPanelRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/control-panel",
  component: () => <ControlPanel />,
});

export const controlPanelPageRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/control-panel/$pageId",
  component: () => <ControlPanel pageId={controlPanelPageRoute.useParams().pageId} />,
});

function ControlPanel({ pageId }: { pageId?: string }): React.ReactElement {
  const { user, loading } = useAuth();
  if (loading) return <MemberDashboardSkeleton />;
  return user ? <ControlPanelFrame pageId={pageId} /> : <Navigate to="/login" />;
}
