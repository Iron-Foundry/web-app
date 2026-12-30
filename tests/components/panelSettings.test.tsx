import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import { PermissionsPage } from "@/components/control-panel/permissions/PermissionsPage";
import { useSettings } from "@/components/control-panel/useSettings";
import { giveBoxesHeight } from "../boxHeight";

let removeHeight = (): void => {};
beforeEach(() => { removeHeight = giveBoxesHeight(4000); });
afterEach(() => { cleanup(); removeHeight(); });

test("a failed part stays unsaved", async () => {
  const stored: string[] = [];
  const load = async (): Promise<{ first: string; second: string }> => ({ first: "a", second: "b" });
  const { result } = renderHook(() => useSettings(load, { first: async () => { throw new Error("No access."); }, second: async (value) => stored.push(value) }));
  await waitFor(() => expect(result.current.settings).not.toBeNull());
  act(() => result.current.settings!.change({ first: "x", second: "y" }));
  await act(() => result.current.settings!.save());
  expect(stored).toEqual(["y"]);
  expect(result.current.settings!.note).toEqual({ ok: false, text: "No access." });
  expect([result.current.settings!.isChanged("first"), result.current.settings!.isChanged("second")]).toEqual([true, false]);
  act(() => result.current.settings!.undo());
  expect(result.current.settings!.draft).toEqual({ first: "a", second: "y" });
});

test("one save sends rights before bypass", async () => {
  const sent: [path: string, body: unknown][] = [];
  const calls = spyOn(globalThis, "fetch").mockImplementation((async (input: RequestInfo | URL, request?: RequestInit) => {
    const path = new URL(String(input), "http://localhost").pathname;
    if (request?.method === "PUT") sent.push([path, JSON.parse(String(request.body))]);
    return Response.json(path.endsWith("/config/rank-mappings") ? { mappings: [{ discord_role_id: "r1", label: "Mentor" }] } : { pages: { "staff.permissions": { read: ["r2"], create: [], edit: [], delete: [] } }, admin_bypass_roles: [] });
  }) as unknown as typeof fetch);
  render(<QueryClientProvider client={new QueryClient()}><PermissionsPage /></QueryClientProvider>);
  fireEvent.change(await screen.findByLabelText("Search pages"), { target: { value: "Page Permissions" } });
  fireEvent.click(await screen.findByRole("button", { name: "read Page Permissions" }));
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
  expect(await screen.findByText("Saved.")).toBeTruthy();
  expect(sent.map(([path]) => path.split("/").at(-1))).toEqual(["page-permissions", "admin-bypass-roles"]);
  expect(sent[0]![1]).toMatchObject({ pages: { "staff.permissions": { read: ["r1", "r2"], create: [], edit: [], delete: [] } } });
  expect(sent[1]![1]).toEqual({ roles: ["r1"] });
  calls.mockRestore();
});
