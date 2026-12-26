import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { API_URL, useAuth } from "@/context/AuthContext";
import { writeStored } from "@/lib/browserStorage";

export interface SignIn {
  apiKey: string;
  setApiKey: (key: string) => void;
  error: string | null;
  isSubmitting: boolean;
  submitKey: (event: React.FormEvent) => Promise<void>;
  openDiscord: () => void;
}

/** The two ways to sign in: Discord, and an API key that the API trades for a token. */
export function useSignIn(): SignIn {
  const { login, refresh } = useAuth();
  const navigate = useNavigate();
  const [apiKey, setApiKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setSubmitting] = useState(false);

  const submitKey = async (event: React.FormEvent): Promise<void> => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const answer = await fetch(`${API_URL}/auth/token`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ api_key: apiKey }) });
      if (answer.status === 401) return setError("Invalid key");
      if (!answer.ok) return setError("Something went wrong - please try again.");
      const { token } = (await answer.json()) as { token: string };
      if (!writeStored("auth_token", token)) return setError("Your browser could not save the sign-in. Restart it and try again.");
      await refresh();
      void navigate({ to: "/members" });
    } catch {
      setError("Network error - please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return { apiKey, setApiKey, error, isSubmitting, submitKey, openDiscord: login };
}
