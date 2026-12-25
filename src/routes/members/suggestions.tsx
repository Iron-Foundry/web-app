import { createRoute } from "@tanstack/react-router";
import { membersLayoutRoute } from "./_layout";
import { registerPage } from "@/lib/permissions";
import { Posts } from "@/components/members/Posts";

registerPage({
  id: "members.suggestions",
  label: "Suggestions",
  description: "Submit and view clan suggestions.",
});

export const membersSuggestionsRoute = createRoute({
  getParentRoute: () => membersLayoutRoute,
  path: "/suggestions",
  component: () => <Posts key="suggestion" type="suggestion" />,
});
