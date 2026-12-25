import { createRoute } from "@tanstack/react-router";
import { Profile } from "@/components/members/Profile";
import { useMember } from "@/hooks/useMember";
import { membersLayoutRoute } from "./_layout";

export const membersProfileRoute = createRoute({
  getParentRoute: () => membersLayoutRoute,
  path: "profile",
  component: ProfilePage,
});

function ProfilePage(): React.ReactElement | null {
  const member = useMember();
  return member && <Profile member={member} />;
}
