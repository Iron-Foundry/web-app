import { createRoute } from "@tanstack/react-router";
import { membersLayoutRoute } from "./_layout";
import { registerPage } from "@/lib/permissions";
import { Templates } from "@/components/members/surveys/Templates";

registerPage({
  id: "members.applications",
  label: "Applications",
  description: "Member application list and submission page.",
});

export const membersApplicationsRoute = createRoute({
  getParentRoute: () => membersLayoutRoute,
  path: "/applications",
  component: () => <Templates category="application" />,
});
