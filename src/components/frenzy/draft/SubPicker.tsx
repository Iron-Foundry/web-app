import { useState } from "react";
import { Loader2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useSubCandidates, useSubIn } from "@/hooks/useFrenzySignupStaff";
import type { DraftTeam } from "@/types/frenzyDraft";

interface Props {
  eventId: number;
  team: DraftTeam;
}

/** Search members with no team and put one onto this team as a sub. */
export function SubPicker({ eventId, team }: Props): React.ReactElement {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { data: candidates, isFetching } = useSubCandidates(eventId, search.trim(), open);
  const subIn = useSubIn(eventId);

  function choose(discordUserId: string): void {
    subIn.mutate(
      { teamId: team.team_id, discordUserId },
      { onError: (err) => toast.error(err instanceof Error ? err.message : "The sub could not be added.") },
    );
    setSearch("");
    setOpen(false);
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button size="icon" variant="ghost" className="h-7 w-7" aria-label={`Sub a member onto ${team.name}`} disabled={subIn.isPending}>
          <UserPlus className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="text-xs">
          Sub onto {team.name}
          {isFetching && <Loader2 className="ml-1 inline h-3 w-3 animate-spin" />}
        </DropdownMenuLabel>
        <div className="p-1">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.stopPropagation()}
            placeholder="Search members..."
            aria-label="Search members"
            className="h-7 text-xs"
          />
        </div>
        <DropdownMenuSeparator />
        {candidates?.length === 0 && (
          <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">No members without a team.</DropdownMenuLabel>
        )}
        {candidates?.map((c) => (
          <DropdownMenuItem key={c.discord_user_id} onSelect={() => choose(c.discord_user_id)} className="text-xs">
            <span className="truncate">{c.rsn}</span>
            <span className="ml-auto truncate text-xs text-muted-foreground">{c.signed_up ? "signed up" : c.discord_username}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
