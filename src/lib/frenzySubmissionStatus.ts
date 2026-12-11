import type { FrenzySubmissionStatus } from "@/types/frenzySubmission";

export const STATUS_COLORS: Record<FrenzySubmissionStatus, string> = {
  pending: "bg-yellow-500/20 text-yellow-600 border-yellow-500/30",
  approved: "bg-green-500/20 text-green-600 border-green-500/30",
  rejected: "bg-red-500/20 text-red-600 border-red-500/30",
};

export const STATUS_WORDS: Record<FrenzySubmissionStatus, string> = {
  pending: "Held for review",
  approved: "Approved",
  rejected: "Rejected",
};
