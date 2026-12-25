import { createRoute } from "@tanstack/react-router";
import { Surveys } from "@/components/staff/Surveys";
import { registerPage } from "@/lib/permissions";
import { staffPortalLayoutRoute } from "./_layout";

registerPage({
  id: "staff.surveys",
  label: "Staff - Surveys",
  description: "Manage survey and application templates, view responses.",
});

export const staffPortalSurveysRoute = createRoute({
  getParentRoute: () => staffPortalLayoutRoute,
  path: "/surveys",
  component: Surveys,
});
