import { createRoute } from "@tanstack/react-router";
import { AboutPage } from "@/components/about/AboutPage";
import { rootRoute } from "./__root";

export const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/about",
  component: AboutPage,
});
