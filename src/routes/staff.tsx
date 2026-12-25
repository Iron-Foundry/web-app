import { createRoute } from "@tanstack/react-router";
import { StaffWall } from "@/components/staff/StaffWall";
import { rootRoute } from "./__root";

export const staffRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/staff",
  component: StaffWall,
});
