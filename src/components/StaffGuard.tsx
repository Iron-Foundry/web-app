import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/context/AuthContext";
import { usePermissions } from "@/context/PermissionsContext";
import { useEffectiveRoles } from "@/context/ViewAsContext";

/**
 * Redirects to `redirectTo` (default: /members) if the current effective
 * roles do not have read permission on `pageId`.
 */
export function StaffGuard({
  pageId,
  children,
  redirectTo = "/members",
}: {
  pageId: string;
  children: React.ReactNode;
  redirectTo?: string;
}) {
  const { user, loading: isSigningIn } = useAuth();
  const { hasPermission, loading: isReadingPermissions } = usePermissions();
  const loading = isSigningIn || isReadingPermissions;
  const effectiveRoles = useEffectiveRoles(user?.effective_roles ?? []);
  const navigate = useNavigate();

  const allowed = !loading && !!user && hasPermission(pageId, "read", effectiveRoles);

  useEffect(() => {
    if (!loading && user && !hasPermission(pageId, "read", effectiveRoles)) {
      navigate({ to: redirectTo });
    }
  }, [loading, user, effectiveRoles, pageId, hasPermission, navigate, redirectTo]);

  if (loading || !allowed) return null;
  return <>{children}</>;
}
