import { createRoute } from "@tanstack/react-router";
import { Templates } from "@/components/members/surveys/Templates";
import { membersLayoutRoute } from "./_layout";

export const applicationDetailRoute = createRoute({
  getParentRoute: () => membersLayoutRoute,
  path: "/applications/$templateId",
  component: ApplicationDetailPage,
});

function ApplicationDetailPage(): React.ReactElement {
  const { templateId } = applicationDetailRoute.useParams();
  return <Templates category="application" templateId={templateId} />;
}
