import { createRoute } from "@tanstack/react-router";
import { membersLayoutRoute } from "./_layout";
import { registerPage } from "@/lib/permissions";
import { Templates } from "@/components/members/surveys/Templates";

registerPage({
  id: "members.surveys",
  label: "Surveys",
  description: "Member survey list and submission page.",
});

export const membersSurveysRoute = createRoute({
  getParentRoute: () => membersLayoutRoute,
  path: "/surveys",
  component: () => <Templates category="survey" />,
});
