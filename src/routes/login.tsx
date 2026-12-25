import { createRoute } from "@tanstack/react-router";
import { LoginPage } from "@/components/login/LoginPage";
import { rootRoute } from "./__root";

export const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  component: () => <LoginPage />,
});
