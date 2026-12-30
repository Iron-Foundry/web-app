import { afterEach, expect, spyOn, test } from "bun:test";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AuthProvider } from "@/context/AuthContext";
import { PermissionsProvider } from "@/context/PermissionsContext";
import { ServicesPage } from "@/components/control-panel/services/ServicesPage";
import { giveBoxesHeight } from "../boxHeight";

const SERVICE = { service_name: "discord-utils", is_healthy: true, last_seen: new Date().toISOString(), version: null, uptime_seconds: 60, summary_metrics: {} };
const BODIES: [string, unknown][] = [
  ["/services/status", [SERVICE]],
  ["/services/uptime", []],
  ["/metrics/wom-rate-limit", []],
  ["/metrics/history", { records: [], modules: ["music"] }],
];
const calls = spyOn(globalThis, "fetch");
const removeHeight = giveBoxesHeight(600);
afterEach(() => { cleanup(); calls.mockRestore(); removeHeight(); });

test("a service opens on its own module", async () => {
  calls.mockImplementation((async (input: RequestInfo | URL) => Response.json(BODIES.find(([path]) => String(input).includes(path))?.[1] ?? {})) as typeof fetch);
  render(<QueryClientProvider client={new QueryClient()}><AuthProvider><PermissionsProvider><ServicesPage /></PermissionsProvider></AuthProvider></QueryClientProvider>);
  fireEvent.click(await screen.findByRole("button", { name: /discord-utils/ }));
  await waitFor(() => expect(calls.mock.calls.some(([input]) => String(input).includes("service=discord-utils") && String(input).includes("module=music"))).toBe(true));
});
