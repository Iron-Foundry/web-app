import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { AuthUser } from "@/types/auth";
import { useViewAs } from "@/context/ViewAsContext";
import { readStored, removeStored, writeStored } from "@/lib/browserStorage";

export type { AuthUser } from "@/types/auth";

export const API_URL: string =
  (window as unknown as { __API_URL__?: string }).__API_URL__ ??
  "http://localhost:8000";

interface AuthContextValue {
  user: AuthUser | null;
  /** The user's true effective roles, ignoring any active "view as" override. */
  realRoles: string[];
  loading: boolean;
  login: () => void;
  logout: () => void;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  realRoles: [],
  loading: true,
  login: () => {},
  logout: () => {},
  refresh: async () => {},
});

const TOKEN_KEY = "auth_token";

export function getAuthToken(): string | null {
  return readStored(TOKEN_KEY);
}

export function getAuthHeaders(): Record<string, string> {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function fetchMe(token: string): Promise<AuthUser | null> {
  const r = await fetch(`${API_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (r.status === 401) return null;
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const data = await r.json() as AuthUser;
  return {
    ...data,
    alts_count: data.alts_count ?? 0,
    discord_roles: data.discord_roles ?? [],
    effective_roles: data.effective_roles ?? data.discord_roles ?? [],
    role_labels: data.role_labels ?? {},
    stats_opt_out: data.stats_opt_out ?? false,
    hide_presence_notifications: data.hide_presence_notifications ?? false,
    referral_source: data.referral_source ?? null,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [realUser, setRealUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const { overrideRoles } = useViewAs();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlToken = params.get("token");
    if (urlToken) {
      writeStored(TOKEN_KEY, urlToken);
      params.delete("token");
      const newSearch = params.toString();
      const newUrl =
        window.location.pathname + (newSearch ? `?${newSearch}` : "");
      window.history.replaceState({}, "", newUrl);
    }

    const stored = readStored(TOKEN_KEY);
    if (!stored) {
      setLoading(false);
      return;
    }

    fetchMe(stored)
      .then((data) => {
        if (data) {
          setRealUser(data);
        } else {
          removeStored(TOKEN_KEY);
        }
      })
      .catch(() => {
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(() => {
    window.location.href = `${API_URL}/auth/login`;
  }, []);

  const logout = useCallback(() => {
    removeStored(TOKEN_KEY);
    setRealUser(null);
  }, []);

  const refresh = useCallback(async () => {
    const token = readStored(TOKEN_KEY);
    if (!token) return;
    try {
      const data = await fetchMe(token);
      if (data) {
        setRealUser(data);
      } else {
        removeStored(TOKEN_KEY);
        setRealUser(null);
      }
    } catch {
    }
  }, []);

  const realRoles = useMemo(() => realUser?.effective_roles ?? [], [realUser]);
  const user = useMemo<AuthUser | null>(
    () =>
      realUser && overrideRoles
        ? { ...realUser, effective_roles: overrideRoles }
        : realUser,
    [realUser, overrideRoles],
  );

  const value = useMemo<AuthContextValue>(
    () => ({ user, realRoles, loading, login, logout, refresh }),
    [user, realRoles, loading, login, logout, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
