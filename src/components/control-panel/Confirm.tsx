import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { usePermissions } from "@/context/PermissionsContext";
import { useEffectiveRoles } from "@/context/ViewAsContext";
import type { PermAction } from "@/types/permissions";

/** True when the viewer may do the action on the page. */
export function useCan(pageId: string, action: PermAction): boolean {
  const { user } = useAuth();
  const roles = useEffectiveRoles(user?.effective_roles ?? []);
  return usePermissions().hasPermission(pageId, action, roles);
}

/** A button for a step that cannot be undone. The question takes the place of the button. */
export function Confirm({ label, question, onConfirm }: { label: string; question: string; onConfirm: () => void }): React.ReactElement {
  const [isAsking, setAsking] = useState(false);
  if (!isAsking) return <Button size="sm" variant="ghost" className="text-destructive" onClick={() => setAsking(true)}>{label}</Button>;
  return <span className="cp-ask"><span>{question}</span><Button size="sm" variant="destructive" onClick={() => { setAsking(false); onConfirm(); }}>{label}</Button><Button size="sm" variant="ghost" onClick={() => setAsking(false)}>Cancel</Button></span>;
}
