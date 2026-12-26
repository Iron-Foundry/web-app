import { useEffect } from "react";
import { createRoute, useNavigate } from "@tanstack/react-router";
import { LoginPage } from "@/components/login/LoginPage";
import { writeStored } from "@/lib/browserStorage";
import { rootRoute } from "./__root";

export const authCallbackRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/auth/callback",
  component: AuthCallbackPage,
});

function AuthCallbackPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    if (token) {
      writeStored("auth_token", token);
      window.history.replaceState({}, "", window.location.pathname);
      navigate({ to: "/members" });
    } else {
      navigate({ to: "/" });
    }
  }, []);

  return <LoginPage isReturning />;
}
