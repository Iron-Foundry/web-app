import { afterEach, expect, spyOn, test } from "bun:test";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import { PermissionsPage } from "@/components/control-panel/permissions/PermissionsPage";
import { RankMappingsPage } from "@/components/control-panel/ranks/RankMappingsPage";

afterEach(cleanup);

/* A save replaces the whole stored list, so an editor over a list that did not load can erase it. */
test.each([
  ["permissions", PermissionsPage, "Failed to load the page permissions."],
  ["rank mappings", RankMappingsPage, "Failed to load rank mappings."],
])("failed %s load offers no save", async (_, Page, message) => {
  const calls = spyOn(globalThis, "fetch").mockImplementation((async () => Response.json({}, { status: 500 })) as unknown as typeof fetch);
  render(<QueryClientProvider client={new QueryClient()}><Page /></QueryClientProvider>);
  expect(await screen.findByText(message)).toBeTruthy();
  expect(screen.queryByRole("button", { name: /save/i })).toBeNull();
  calls.mockRestore();
});
