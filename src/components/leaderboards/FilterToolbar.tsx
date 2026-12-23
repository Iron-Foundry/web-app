import { useState } from "react";
import { Filter, LayoutGrid, LayoutList, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { RankFilterList } from "@/components/leaderboards/RankFilterList";
import { useLeaderboardContext } from "@/components/leaderboards/LeaderboardContext";
import { cn } from "@/lib/utils";

interface FilterToolbarProps {
  search: string;
  onSearchChange: (search: string) => void;
  placeholder: string;
  rank: string | null;
  onRankChange: (rank: string | null) => void;
  rankCounts: Record<string, number>;
}

/** The search, the rank filter and the density of a leaderboard. */
export function FilterToolbar({ search, onSearchChange, placeholder, rank, onRankChange, rankCounts }: FilterToolbarProps): React.ReactElement {
  const { compact, setDensity } = useLeaderboardContext();
  const [isOpen, setOpen] = useState(false);
  return (
    <div className="flex items-center gap-2">
      <div className="relative flex-1 min-w-0">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
        <Input aria-label="Search" value={search} onChange={(e) => onSearchChange(e.target.value)} placeholder={placeholder} className="pl-8 h-8 text-sm w-full" />
      </div>
      <Popover open={isOpen} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className={cn("gap-1.5 h-8 shrink-0", rank && "border-primary text-primary")}>
            <Filter className="h-3.5 w-3.5" />
            {rank ?? "Filter"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-52 p-1.5" align="end">
          <RankFilterList active={rank} counts={rankCounts} onChange={(next) => { onRankChange(next); setOpen(false); }} />
        </PopoverContent>
      </Popover>
      <Button
        variant="ghost"
        size="sm"
        aria-pressed={compact}
        onClick={() => setDensity(compact ? "comfortable" : "compact")}
        title={compact ? "Switch to comfortable view" : "Switch to compact view"}
        className="gap-1.5 text-muted-foreground hover:text-foreground h-8 shrink-0"
      >
        {compact ? <LayoutGrid className="h-4 w-4" /> : <LayoutList className="h-4 w-4" />}
        <span className="text-xs hidden sm:inline">{compact ? "Comfortable" : "Compact"}</span>
      </Button>
    </div>
  );
}
