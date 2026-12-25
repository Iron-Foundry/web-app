import { afterEach, expect, spyOn, test } from "bun:test";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryHistory, createRootRoute, createRoute, createRouter, Outlet, RouterProvider } from "@tanstack/react-router";
import { act, cleanup, render, screen } from "@testing-library/react";
import { StaffGuard } from "@/components/StaffGuard";
import { AuthProvider } from "@/context/AuthContext";
import { PermissionsProvider } from "@/context/PermissionsContext";

const ROLE = "r1";
const calls = spyOn(globalThis, "fetch");
afterEach(() => { cleanup(); calls.mockRestore(); localStorage.removeItem("auth_token"); });

function guardedPage(): React.ReactElement {
  const root = createRootRoute({ component: Outlet });
  const tickets = createRoute({ getParentRoute: () => root, path: "/tickets", component: () => <StaffGuard pageId="staff.all-tickets" redirectTo="/overview"><p>All tickets</p></StaffGuard> });
  const overview = createRoute({ getParentRoute: () => root, path: "/overview", component: () => <p>Overview</p> });
  const router = createRouter({ routeTree: root.addChildren([tickets, overview]), history: createMemoryHistory({ initialEntries: ["/tickets"] }) });
  return (
    <QueryClientProvider client={new QueryClient()}>
      <AuthProvider><PermissionsProvider><RouterProvider router={router as never} /></PermissionsProvider></AuthProvider>
    </QueryClientProvider>
  );
}

test("a direct link waits for the permissions", async () => {
  localStorage.setItem("auth_token", "token");
  let sendPermissions = (_: Response): void => {};
  const permissions = new Promise<Response>((resolve) => { sendPermissions = resolve; });
  calls.mockImplementation((async (input: RequestInfo | URL) => (String(input).endsWith("/auth/me") ? Response.json({ discord_user_id: "1", username: "ada", discord_roles: [ROLE] }) : permissions)) as typeof fetch);
  render(guardedPage());
  await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
  expect(screen.queryByText("Overview")).toBeNull();
  sendPermissions(Response.json({ pages: { "staff.all-tickets": { read: [ROLE] } }, admin_bypass_roles: [] }));
  expect(await screen.findByText("All tickets")).toBeTruthy();
});
