import { createRoute } from "@tanstack/react-router";
import { Settings } from "@/components/members/settings/Settings";
import { membersLayoutRoute } from "./_layout";

export const membersSettingsRoute = createRoute({
  getParentRoute: () => membersLayoutRoute,
  path: "settings",
  component: Settings,
});
