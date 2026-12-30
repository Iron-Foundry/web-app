import { afterEach, expect, spyOn, test } from "bun:test";
import { cleanup, render, screen } from "@testing-library/react";
import { DiscordConfigPage } from "@/components/control-panel/discord/DiscordConfigPage";

afterEach(cleanup);

/* A save replaces the stored value, so an editor over a value that did not load can erase it. */
test.each(["/config/discord-feature/broadcast", "/config/discord-feature/join-roles", "/role-panels"])("failed %s load offers no save", async (failed) => {
  const calls = spyOn(globalThis, "fetch").mockImplementation((async (input: RequestInfo | URL) =>
    String(input).endsWith(failed) ? Response.json({}, { status: 500 }) : Response.json({ roles: [], emojis: [], panels: [], categories: [], uncategorized: [], role_ids: [] })) as unknown as typeof fetch);
  render(<DiscordConfigPage />);
  expect(await screen.findByText(/Failed to load config/)).toBeTruthy();
  expect(screen.queryByRole("button", { name: /save/i })).toBeNull();
  calls.mockRestore();
});
