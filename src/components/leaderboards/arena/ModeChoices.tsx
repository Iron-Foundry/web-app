import { choicesOf, MODE_KEYS, nearestMode, type BoardMode, type ModeKey } from "@/lib/leaderboards/boards";

const TITLES: Record<ModeKey, string> = { mode: "Mode", size: "Team size", variant: "Time" };

const capital = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

/** What a mode is in words: "Expert", "3 players", "Overall". */
export function modeWords({ mode, size, variant }: BoardMode): string[] {
  const players = size && size !== "Solo" ? `${size} players` : size;
  return [mode, players, variant].filter(Boolean).map(capital);
}

interface ModeChoicesProps {
  modes: BoardMode[];
  open: BoardMode;
  onChoose: (mode: BoardMode) => void;
}

/** The modes, the team sizes and the kinds of time of a board. A board with one of each shows none. */
export function ModeChoices({ modes, open, onChoose }: ModeChoicesProps): React.ReactElement | null {
  const rows = MODE_KEYS.map((key) => ({ key, values: choicesOf(modes, key) })).filter(({ values }) => values.length);
  if (!rows.length) return null;
  return (
    <div className="board-modes">
      {rows.map(({ key, values }) => (
        <div key={key} role="group" aria-label={TITLES[key]}>
          <span className="text-muted-foreground">{TITLES[key]}</span>
          <p>
            {values.map((value) => (
              <button key={value} type="button" className="board-choice" aria-pressed={value === open[key]} onClick={() => onChoose(nearestMode(modes, open, key, value))}>
                {capital(value)}
              </button>
            ))}
          </p>
        </div>
      ))}
    </div>
  );
}
