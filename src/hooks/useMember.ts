import { useQuery } from "@tanstack/react-query";
import { getAccounts, type LinkedAccount } from "@/api/accounts";
import { useAuth, type AuthUser } from "@/context/AuthContext";
import { useMeStats, useMyBadges, useMyRankings } from "@/hooks/useMemberDashboard";
import { queryKeys } from "@/lib/queryKeys";
import { highestRoleDisplay } from "@/lib/ranks";
import type { AccountRanking, MeStats, PlayerBadge } from "@/types/members";

export interface Member {
  user: AuthUser;
  topRole: string | null;
  accounts: LinkedAccount[];
  rankings: AccountRanking[];
  /** The rankings are known, so the figures can load in the right gear. */
  isReady: boolean;
  badges: PlayerBadge[];
  stats: MeStats | undefined;
}

/** What the dashboard and the profile know of the signed-in member. */
export function useMember(): Member | null {
  const { user } = useAuth();
  const { data: badges = [] } = useMyBadges(user?.discord_user_id);
  const { data: stats } = useMeStats(user?.rsn);
  const { data: rankings, isLoading } = useMyRankings(user?.discord_user_id);
  const { data: accounts = [] } = useQuery({ queryKey: queryKeys.members.accounts(), queryFn: getAccounts, enabled: !!user, staleTime: 300_000 });
  if (!user) return null;
  return { user, topRole: highestRoleDisplay(user.effective_roles, user.role_labels), accounts, rankings: rankings ?? [], isReady: !isLoading, badges, stats };
}
