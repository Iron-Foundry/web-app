import { useState } from "react";
import type { FeedbackItem } from "@/components/feedback/feedbackTypes";
import { UnderlineTabs } from "@/components/layout/UnderlineTabs";
import { Input } from "@/components/ui/input";
import { VirtualLines } from "@/components/lists/VirtualLines";
import { Status } from "./Post";
import type { Board } from "./useBoard";

type SearchMode = "title" | "user";

const hasText = (item: FeedbackItem, mode: SearchMode, text: string): boolean =>
  ((mode === "user" ? item.author_name : item.title) ?? "").toLowerCase().includes(text.trim().toLowerCase());

interface LinesProps {
  posts: FeedbackItem[];
  board: Board;
  openId?: number | null;
  onOpen: (id: number) => void;
}

/** One line per post, its title and its status. The title opens it, with its author, hearts and replies. */
export function PostLines({ posts, board, openId, onOpen }: LinesProps): React.ReactElement {
  return (
    <VirtualLines items={posts} keyOf={(post) => String(post.id)} size={37} openKey={openId == null ? null : String(openId)}>
      {(post) => <div className="vl-line is-pair" data-open={post.id === openId || undefined}><button type="button" className="font-rs-bold" aria-current={post.id === openId || undefined} title={post.title} onClick={() => onOpen(post.id)}>{post.title}</button><Status post={post} board={board} /></div>}
    </VirtualLines>
  );
}

/** The resolved posts, with a search by title or by user. */
export function Resolved({ board, openId, onOpen }: { board: Board; openId?: number | null; onOpen: (id: number) => void }): React.ReactElement | null {
  const [text, setText] = useState("");
  const [mode, setMode] = useState<SearchMode>("title");
  if (board.isLoading || board.hasFailed) return null;
  const found = text.trim() ? board.resolved.filter((item) => hasText(item, mode, text)) : board.resolved;
  return (
    <section className="fb-resolved">
      <header>
        <h2 className="font-rs-bold">Resolved <span>{board.resolved.length}</span></h2>
        <Input aria-label="Search the resolved posts" placeholder={mode === "title" ? "Search by title..." : "Search by user..."} value={text} onChange={(e) => setText(e.target.value)} />
        <UnderlineTabs label="Search in" tabs={[{ value: "title", label: "Title" }, { value: "user", label: "User" }]} value={mode} onChange={setMode} />
      </header>
      {found.length ? <PostLines posts={found} board={board} openId={openId} onOpen={onOpen} /> : <p className="fb-note">{text.trim() ? "No results found." : "Nothing here yet."}</p>}
    </section>
  );
}
