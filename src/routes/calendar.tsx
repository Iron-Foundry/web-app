import { createRoute } from "@tanstack/react-router";
import { CalendarPage } from "@/components/calendar/CalendarPage";
import { LavaPage } from "@/components/lava/LavaPage";
import { registerPage } from "@/lib/permissions";
import { rootRoute } from "./__root";

registerPage({
  id: "calendar",
  label: "Calendar",
  description: "Edit the banners and the Discord events of the calendar.",
});

export const calendarRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/calendar",
  component: () => <LavaPage name="calendar"><CalendarPage /></LavaPage>,
});
