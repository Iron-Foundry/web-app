import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useEditSignup, useSignupAccounts } from "@/hooks/useFrenzySignupStaff";
import type { FrenzySignupOut } from "@/types/frenzy";

interface Props {
  eventId: number;
  signup: FrenzySignupOut;
}

/** Switch which of a member's linked RSNs their frenzy signup uses. */
export function SignupRsnSwitcher({ eventId, signup }: Props): React.ReactElement {
  const [open, setOpen] = useState(false);
  const { data: accounts, isLoading } = useSignupAccounts(eventId, signup.id, open);
  const edit = useEditSignup(eventId);

  function switchTo(accountId: number): void {
    edit.mutate(
      { signupId: signup.id, patch: { account_id: accountId } },
      { onError: (err) => toast.error(err instanceof Error ? err.message : "The RSN could not be changed.") },
    );
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          disabled={edit.isPending}
          title="Switch which RSN this signup uses"
          className="truncate text-left underline-offset-2 hover:underline disabled:no-underline"
        >
          {signup.rsn}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        <DropdownMenuLabel className="text-xs">
          Sign up as
          {isLoading && <Loader2 className="ml-1 inline h-3 w-3 animate-spin" />}
        </DropdownMenuLabel>
        {accounts?.length === 0 && (
          <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">No linked accounts.</DropdownMenuLabel>
        )}
        {accounts?.map((account) => (
          <DropdownMenuItem key={account.id} disabled={account.in_use} onSelect={() => switchTo(account.id)} className="text-xs">
            {account.in_use ? <Check className="h-3 w-3 text-emerald-500" /> : <span className="w-3" />}
            <span className="truncate">{account.rsn}</span>
            {account.is_primary && <span className="ml-auto text-xs text-muted-foreground">main</span>}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
