import { useState, type ReactNode } from "react";
import { BoardNote } from "./BoardHead";
import { PostDialog, WholePost } from "./Post";
import { PostLines, Resolved } from "./PostLines";
import type { Board } from "./useBoard";

const WIDE = "(min-width: 64rem)";

/** All posts as lines at the left, and the open one whole at the right. A narrow window opens it in a dialog. */
export function ReaderBoard({ board, head }: { board: Board; head: ReactNode }): React.ReactElement {
  const [id, setId] = useState<number | null>(null);
  const [inDialog, setInDialog] = useState(false);
  const post = [...board.active, ...board.resolved].find((item) => item.id === id) ?? null;
  const read = post ?? board.active[0] ?? null;
  const show = (next: number): void => { setId(next); setInDialog(!matchMedia(WIDE).matches); };
  return (
    <div className="lava-inner fb">
      {head}
      <div className="fb-reader">
        <div>
          <BoardNote board={board} />
          {!board.isLoading && !board.hasFailed && board.active.length > 0 && <PostLines posts={board.active} board={board} openId={read?.id} onOpen={show} />}
          <Resolved board={board} openId={read?.id} onOpen={show} />
        </div>
        {read && <article className="fb-page"><h2 className="font-rs-bold">{read.title}</h2><WholePost post={read} board={board} /></article>}
      </div>
      <PostDialog post={inDialog ? post : null} board={board} onClose={() => setInDialog(false)} />
    </div>
  );
}
