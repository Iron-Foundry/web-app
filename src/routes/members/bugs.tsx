import { createRoute } from "@tanstack/react-router";
import { membersLayoutRoute } from "./_layout";
import { registerPage } from "@/lib/permissions";
import { Posts } from "@/components/members/Posts";

registerPage({
  id: "members.bugs",
  label: "Bug Reports",
  description: "Submit and view bug reports.",
});

export const membersBugsRoute = createRoute({
  getParentRoute: () => membersLayoutRoute,
  path: "/bugs",
  component: () => <Posts key="bug" type="bug" />,
});
