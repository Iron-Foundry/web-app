import type { FrenzySignupOut } from "@/types/frenzy";

/** The signups on one team whose RSN or Discord name holds the query, case ignored, by RSN. */
export function teammates(signups: FrenzySignupOut[], teamId: number, query: string): FrenzySignupOut[] {
  const needle = query.trim().toLowerCase();
  return signups
    .filter((s) => s.team_id === teamId)
    .filter((s) => !needle || s.rsn.toLowerCase().includes(needle) || (s.discord_username ?? "").toLowerCase().includes(needle))
    .sort((a, b) => a.rsn.localeCompare(b.rsn));
}

/** True when the signup is the player a submission is credited to now. */
export function isCredited(signup: FrenzySignupOut, playerRsn: string): boolean {
  return signup.rsn.toLowerCase() === playerRsn.toLowerCase();
}
