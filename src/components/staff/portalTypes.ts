/* The shapes of the staff routes of the API. */
export interface ReferralMember {
  discord_user_id: string;
  discord_username: string;
  discord_avatar_url: string | null;
  rsn: string | null;
  referral_source: string | null;
  referral_detail: string | null;
  join_date: string | null;
  created_at: string | null;
}

export interface MemberRow {
  discord_user_id: string;
  discord_username: string;
  discord_avatar_url: string | null;
  rsn: string | null;
  clan_rank: string | null;
  discord_roles: string[];
}

export interface MemberDetail extends MemberRow {
  stats_opt_out: boolean;
  hide_presence_notifications: boolean;
  join_date: string | null;
  created_at: string;
  updated_at: string;
  total_loot_value: number;
  clan_donated: number;
  collection_log_slots: number;
  collection_log_slots_max: number;
  recruited_by: string | null;
  referral_source: string | null;
  referral_detail: string | null;
  key_is_active: boolean;
  key_created_at: string | null;
  key_expires_at: string | null;
  temp_vc_lock_status: string | null;
  temp_vc_member_limit: number | null;
  temp_vc_bitrate: number | null;
  ticket_count: number;
  badges: { badge_id: string; name: string; description: string; icon: string | null; color: string; text_color: string; assigned_at: string | null }[];
  ranking: { rank: string; points: number; boss_points: number; skill_points: number; updated_at: string } | null;
}

export const SOURCE_LABELS: Record<string, string> = {
  reddit: "Reddit", osrs_discord: "OSRS Discord", website: "Website", recruited_by: "Recruited by", instagram: "Instagram", other: "Other", prefer_not_to_say: "Prefer not to say",
};

export const dayOf = (iso: string): string => new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
