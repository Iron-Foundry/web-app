import { afterEach, expect, spyOn, test } from "bun:test";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryHistory, createRootRoute, createRoute, createRouter, Outlet, RouterProvider } from "@tanstack/react-router";
import { cleanup, render, waitFor } from "@testing-library/react";
import { ControlPanelFrame } from "@/components/control-panel/ControlPanelFrame";
import { AuthProvider } from "@/context/AuthContext";
import { PermissionsProvider } from "@/context/PermissionsContext";
import { ControlPanelDeepLink } from "@/routes/__root";

const ROLE = "r1";
const calls = spyOn(globalThis, "fetch");
afterEach(() => { cleanup(); calls.mockReset(); localStorage.removeItem("auth_token"); });

/* The viewer may read Badges and Content. Content stands first in the sidebar. */
test.each([
  ["/", "/"],
  ["/?cp=badges", "/control-panel/badges"],
  ["/control-panel", "/control-panel/content"],
  ["/control-panel/permissions", "/control-panel/content"],
  ["/control-panel/parties", "/control-panel/content"],
])("%s opens %s", async (from, to) => {
  localStorage.setItem("auth_token", "token");
  const grant = { read: [ROLE], create: [], edit: [], delete: [] };
  calls.mockImplementation((async (input: RequestInfo | URL) => {
    const path = String(input);
    if (path.endsWith("/auth/me")) return Response.json({ discord_user_id: "1", username: "ada", discord_roles: [ROLE], effective_roles: [ROLE] });
    if (path.endsWith("/config/page-permissions")) return Response.json({ pages: { "staff.badges": grant, "staff.content": grant }, admin_bypass_roles: [] });
    return Response.json([]);
  }) as typeof fetch);
  const root = createRootRoute({ component: () => <><ControlPanelDeepLink /><Outlet /></> });
  const home = createRoute({ getParentRoute: () => root, path: "/", component: () => <p>Home</p> });
  const first = createRoute({ getParentRoute: () => root, path: "/control-panel", component: () => <ControlPanelFrame /> });
  const page = createRoute({ getParentRoute: () => root, path: "/control-panel/$pageId", component: () => <ControlPanelFrame pageId={page.useParams().pageId} /> });
  const router = createRouter({ routeTree: root.addChildren([home, first, page]), history: createMemoryHistory({ initialEntries: [from] }) });
  const { container } = render(<QueryClientProvider client={new QueryClient()}><AuthProvider><PermissionsProvider><RouterProvider router={router as never} /></PermissionsProvider></AuthProvider></QueryClientProvider>);
  await waitFor(() => expect(container.querySelector(to === "/" ? "p" : ".cp-body h1")).not.toBeNull());
  expect(router.state.location.pathname).toBe(to);
});
