import { useState } from "react";
import type { GoalList } from "@/api/goals";
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Slider } from "@/components/ui/slider";
import { doneIn, foundPlayers } from "./goalLists";

const MOST_FOUND = 8;

export function YearSlider({ years, year, onYear }: { years: number[]; year: number; onYear: (year: number) => void }): React.ReactElement {
  return (
    <div className="cg-years">
      <Slider aria-label="Year" min={years[0]} max={years.at(-1)} step={1} value={[year]} onValueChange={([next]) => onYear(next!)} />
      <p>{years.map((one) => <button key={one} type="button" aria-pressed={one === year} onClick={() => onYear(one)}>{one}</button>)}</p>
    </div>
  );
}

/** Finds any account of the clan by its name, also one with no goals in the year. */
export function PlayerSearch({ lists, year, onPick }: { lists: GoalList[]; year: number; onPick: (rsn: string) => void }): React.ReactElement {
  const [text, setText] = useState("");
  const stateOf = ({ goals }: GoalList): string => {
    const own = goals.filter((goal) => goal.year === year);
    return own.length ? `${doneIn(own)} of ${own.length} complete` : `No goals for ${year}`;
  };
  return (
    <Command className="cg-search" shouldFilter={false} label="Find a player" onKeyDown={(e) => { if (e.key === "Escape") setText(""); }}>
      <CommandInput placeholder="Find a player..." value={text} onValueChange={setText} />
      {text.trim() && (
        <CommandList>
          <CommandEmpty>No players found.</CommandEmpty>
          {foundPlayers(lists, text, MOST_FOUND).map((list) => <CommandItem key={list.rsn} value={list.rsn} onSelect={() => { setText(""); onPick(list.rsn); }}><b>{list.rsn}</b><span>{stateOf(list)}</span></CommandItem>)}
        </CommandList>
      )}
    </Command>
  );
}
