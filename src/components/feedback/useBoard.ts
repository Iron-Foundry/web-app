import { useEffect, useMemo, useState } from "react";
import type { FeedbackItem } from "@/components/feedback/feedbackTypes";
import { API_URL, getAuthHeaders, useAuth } from "@/context/AuthContext";
import { usePermissions } from "@/context/PermissionsContext";
import { useEffectiveRoles } from "@/context/ViewAsContext";
import { ARCHIVED_STATUSES, sortActive } from "@/lib/feedbackBoard";
import type { FeedbackType } from "@/lib/feedbackDraft";

export interface Board {
  type: FeedbackType;
  setType: (type: FeedbackType) => void;
  active: FeedbackItem[];
  resolved: FeedbackItem[];
  isLoading: boolean;
  hasFailed: boolean;
  isMember: boolean;
  isStaff: boolean;
  heart: (id: number) => Promise<void>;
  setStatus: (id: number, status: string) => Promise<void>;
  add: (item: FeedbackItem) => void;
  change: (id: number, next: Partial<FeedbackItem>) => void;
  editing: FeedbackItem | null;
  setEditing: (item: FeedbackItem | null) => void;
}

/** The posts of one type and all that a reader can do with them. A visitor only reads, a member submits, hearts and replies, and staff also set the status and pin. */
export function useBoard(first: FeedbackType = "suggestion"): Board {
  const { user } = useAuth();
  const { hasPermission } = usePermissions();
  const isStaff = hasPermission("staff.feedback", "edit", useEffectiveRoles(user?.effective_roles ?? []));
  const isMember = user !== null;
  const [type, setType] = useState<FeedbackType>(first);
  const [items, setItems] = useState<FeedbackItem[]>([]);
  const [state, setState] = useState<"loading" | "failed" | "ready">("loading");
  const [editing, setEditing] = useState<FeedbackItem | null>(null);

  useEffect(() => {
    let isOld = false;
    setState("loading");
    fetch(`${API_URL}/feedback?type=${type}`, { headers: isMember ? getAuthHeaders() : {} })
      .then((r) => (r.ok ? (r.json() as Promise<FeedbackItem[]>) : Promise.reject(new Error(`Feedback answered ${r.status}`))))
      .then((next) => { if (!isOld) { setItems(next); setState("ready"); } })
      .catch((error: unknown) => { console.error(error); if (!isOld) setState("failed"); });
    return () => { isOld = true; };
  }, [type, isMember]);

  const change = (id: number, next: Partial<FeedbackItem>): void => setItems((all) => all.map((item) => (item.id === id ? { ...item, ...next } : item)));

  const heart = async (id: number): Promise<void> => {
    const res = await fetch(`${API_URL}/feedback/${id}/react`, { method: "POST", headers: getAuthHeaders() });
    if (!res.ok) return;
    const { hearted, heart_count } = await res.json() as { hearted: boolean; heart_count: number };
    change(id, { is_hearted: hearted, heart_count });
  };
  const setStatus = async (id: number, status: string): Promise<void> => {
    const res = await fetch(`${API_URL}/feedback/${id}/status`, { method: "PATCH", headers: { ...getAuthHeaders(), "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    if (res.ok) change(id, { status });
  };

  const closed = ARCHIVED_STATUSES[type];
  const active = useMemo(() => sortActive(items.filter((item) => !closed.has(item.status))), [items, closed]);
  const resolved = useMemo(() => items.filter((item) => closed.has(item.status)), [items, closed]);
  return {
    type, setType, active, resolved, isLoading: state === "loading", hasFailed: state === "failed", isMember, isStaff,
    heart, setStatus, add: (item) => { if (item.type === type) setItems((all) => [item, ...all]); }, change, editing, setEditing,
  };
}
