import { apiFetch } from "@/api/client";
import type {
  FrenzySubmissionCreate,
  FrenzySubmissionList,
  MySubmission,
  MySubmissionBody,
} from "@/types/frenzySubmission";

export interface SubmissionFilters {
  team_id?: number;
  status?: string;
  submission_type?: string;
  source?: string;
  player_rsn?: string;
  auto_approved?: boolean;
  likely_duplicate?: boolean;
  submitted_after?: string;
  submitted_before?: string;
  q?: string;
  limit?: number;
  offset?: number;
}

/** A review decision; `tier`, `source_name` and `item_name` together move an item to that card item. */
export interface SubmissionReview {
  status: string;
  review_notes?: string | null;
  tier?: string;
  source_name?: string;
  item_name?: string;
}

function submissionQuery(params?: SubmissionFilters): string {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined && value !== null && value !== "") qs.set(key, String(value));
  }
  const query = qs.toString();
  return query ? `?${query}` : "";
}

export const frenzySubmissionsApi = {
  listSubmissions: (eventId: number, params?: SubmissionFilters) =>
    apiFetch<FrenzySubmissionList>(`/frenzy/events/${eventId}/submissions${submissionQuery(params)}`),
  createSubmission: (eventId: number, data: FrenzySubmissionCreate) =>
    apiFetch<{ id: number; status: string; auto_approved: boolean }>(
      `/frenzy/events/${eventId}/submissions`,
      { method: "POST", body: JSON.stringify(data) },
    ),
  patchSubmission: (eventId: number, submissionId: number, data: SubmissionReview) =>
    apiFetch<{ ok: boolean; status: string }>(
      `/frenzy/events/${eventId}/submissions/${submissionId}`,
      { method: "PATCH", body: JSON.stringify(data) },
    ),
  creditSubmission: (eventId: number, submissionId: number, signupId: number) =>
    apiFetch<{ ok: boolean; player_rsn: string }>(
      `/frenzy/events/${eventId}/submissions/${submissionId}/credit`,
      { method: "PUT", body: JSON.stringify({ signup_id: signupId }) },
    ),
  deleteSubmission: (eventId: number, submissionId: number) =>
    apiFetch<{ ok: boolean }>(
      `/frenzy/events/${eventId}/submissions/${submissionId}`,
      { method: "DELETE" },
    ),
  listMine: (eventId: number) => apiFetch<MySubmission[]>(`/frenzy/events/${eventId}/my-submissions`),
  createMine: (eventId: number, data: MySubmissionBody) =>
    apiFetch<MySubmission>(`/frenzy/events/${eventId}/my-submissions`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  withdrawMine: (eventId: number, submissionId: number) =>
    apiFetch<void>(`/frenzy/events/${eventId}/my-submissions/${submissionId}`, { method: "DELETE" }),
};
