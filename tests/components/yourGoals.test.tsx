import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { GoalList } from "@/api/goals";
import { YourGoals } from "@/components/goals/YourGoals";
import { AuthProvider } from "@/context/AuthContext";
import type { Goal } from "@/types/goals";

const YEAR = new Date().getFullYear();
const OLD: Goal = { id: "old", title: "Fire cape", category: "osrs", type: "checkbox", checked: true, current: 0, target: 1, unit: "", year: YEAR - 1 };
const SLOTS: Goal = { id: "slots", title: "Log slots", category: "clan", current: 612, target: 700, unit: "slots", year: YEAR };
const ZULRAH: Goal = { id: "zulrah", title: "Zulrah", category: "osrs", current: 5, target: 2000, unit: "kc", year: YEAR, wmMetricType: "boss_kc", wmMetric: "zulrah" };

const calls = spyOn(globalThis, "fetch");
let saved: unknown;

beforeEach(() => {
  localStorage.setItem("auth_token", "token");
  saved = undefined;
  calls.mockImplementation((async (url: string, request?: RequestInit) => {
    const path = String(url);
    if (request?.method === "PUT") saved = JSON.parse(String(request.body));
    if (path.includes("/auth/me")) return Response.json({ discord_user_id: "1", username: "ada", rsn: "Ada", effective_roles: [], discord_roles: [] });
    if (path.includes("/members/me/accounts")) return Response.json([{ id: 1, rsn: "Ada", is_primary: true, created_at: "" }]);
    if (path.includes("/members/me/goals/")) return Response.json({ rsn: "Ada", goals: [OLD, SLOTS, ZULRAH], share_token: "t", carried_year: YEAR, updated_at: null });
    return Response.json([]);
  }) as unknown as typeof fetch);
});
afterEach(() => { cleanup(); localStorage.removeItem("auth_token"); calls.mockReset(); });

function show(year: number = YEAR): void {
  const lists = [{ rsn: "Ada", clan_rank: null, discord_rank: null, updated_at: null, goals: [OLD, SLOTS, { ...ZULRAH, current: 1204 }] }] as GoalList[];
  render(<QueryClientProvider client={new QueryClient()}><AuthProvider><YourGoals lists={lists} year={year} /></AuthProvider></QueryClientProvider>);
}

test("an edit keeps the other goals", async () => {
  show();
  fireEvent.click((await screen.findAllByRole("button", { name: "Edit" }))[0]!);
  fireEvent.change(screen.getByLabelText("Progress"), { target: { value: "640" } });
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(saved).toEqual({ goals: [OLD, { ...SLOTS, current: 640 }, ZULRAH], carried_year: YEAR }));
});

test("a tracked goal has no progress field", async () => {
  show();
  fireEvent.click((await screen.findAllByRole("button", { name: "Edit" }))[1]!);
  expect(screen.getByLabelText("Target")).toBeTruthy();
  expect(screen.queryByLabelText("Progress")).toBeNull();
});

test("a removal asks first", async () => {
  show();
  fireEvent.click((await screen.findAllByRole("button", { name: "Remove" }))[0]!);
  expect(saved).toBeUndefined();
  fireEvent.click(screen.getAllByRole("button", { name: "Remove" })[0]!);
  await waitFor(() => expect(saved).toEqual({ goals: [OLD, ZULRAH], carried_year: YEAR }));
});

test("a past year has no controls", async () => {
  show(YEAR - 1);
  expect(await screen.findByText("Fire cape")).toBeTruthy();
  expect(screen.queryAllByRole("button")).toEqual([]);
});
