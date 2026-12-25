import { useEffect, useState } from "react";
import { API_URL, getAuthHeaders } from "@/context/AuthContext";

/** The answer of a staff route, "loading" or "failed", and a way to change the answer on the page after an edit. */
export function useStaffCall<T>(path: string): [T | "loading" | "failed", (change: (now: T) => T) => void] {
  const [value, setValue] = useState<T | "loading" | "failed">("loading");
  useEffect(() => {
    let isOld = false;
    fetch(`${API_URL}${path}`, { headers: getAuthHeaders() })
      .then((r) => (r.ok ? (r.json() as Promise<T>) : Promise.reject(new Error(`${path} answered ${r.status}`))))
      .then((next) => { if (!isOld) setValue(() => next); })
      .catch((error: unknown) => { console.error(error); if (!isOld) setValue("failed"); });
    return () => { isOld = true; };
  }, [path]);
  return [value, (change) => setValue((now) => (now === "loading" || now === "failed" ? now : change(now as T)))];
}
