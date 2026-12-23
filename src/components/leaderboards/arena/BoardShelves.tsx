import { useState } from "react";
import type { BoardKind } from "@/lib/leaderboards/boardKinds";
import { entriesOf, type Board, type BoardMode } from "@/lib/leaderboards/boards";

/** How far the image goes down so the figure stands on the ground: a wide still is lower than its box. */
function groundShift(img: HTMLImageElement, drop: number): number {
  const box = img.offsetHeight;
  if (!drop || !box) return 0;
  return (drop * Math.min(box, (img.offsetWidth * img.naturalHeight) / img.naturalWidth)) / box;
}

function ShelfStill({ still, name, drop }: { still: string; name: string; drop: number }): React.ReactElement | null {
  const [shift, setShift] = useState(0);
  const [hasFailed, setFailed] = useState(false);
  if (hasFailed) return null;
  return (
    <span className="arena-stand">
      <img src={still} alt={name} loading="lazy" style={{ transform: `translateY(${shift}%)` }} onLoad={(e) => setShift(groundShift(e.currentTarget, drop))} onError={() => setFailed(true)} />
    </span>
  );
}

interface BoardShelvesProps {
  /** The boards that match, in shelf order. */
  boards: Board[];
  openKey: string;
  kind: BoardKind;
  modeOf: (board: Board) => BoardMode;
  rank: string | null;
  onOpen: (board: Board) => void;
}

/** All boards on their shelves. Boards of times show their record under the name. */
export function BoardShelves({ boards, openKey, kind, modeOf, rank, onOpen }: BoardShelvesProps): React.ReactElement {
  const shelves = [...new Set(boards.map(({ shelf }) => shelf))];
  return (
    <div className="mt-12">
      {shelves.map((shelf) => (
        <section key={shelf} className="arena-shelf">
          <h2 className="font-rs-bold">{shelf}</h2>
          <ul>
            {boards.filter((board) => board.shelf === shelf).map((board) => {
              const best = kind.isTime ? entriesOf(modeOf(board), rank)[0] : undefined;
              return (
                <li key={board.key}>
                  <button type="button" aria-pressed={board.key === openKey} onClick={() => onOpen(board)}>
                    {board.still && <ShelfStill key={board.still} still={board.still} name={board.name} drop={board.drop} />}
                    <b className="arena-name font-rs-bold font-normal">{board.name}</b>
                    {best && <span className="arena-best"><span className="truncate">{best.name}</span><b className="font-rs-bold font-normal">{kind.format(best.value)}</b></span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
