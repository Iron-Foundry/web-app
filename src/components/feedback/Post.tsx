import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { AttachmentGrid } from "@/components/feedback/FeedbackParts";
import { BUG_STATUSES, relativeTime, STATUS_LABEL, SUGGESTION_STATUSES } from "@/components/feedback/feedbackStatus";
import type { FeedbackDetailItem, FeedbackItem, FeedbackReply } from "@/components/feedback/feedbackTypes";
import { ReplyThread } from "@/components/feedback/ReplyThread";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { API_URL, getAuthHeaders } from "@/context/AuthContext";
import type { Board } from "./useBoard";

interface PostProps {
  post: FeedbackItem;
  board: Board;
}

const Byline = ({ post }: { post: FeedbackItem }): React.ReactElement => <span className="fb-by">{post.is_anonymous ? "Anonymous" : (post.author_name ?? "Anonymous")}, {relativeTime(post.created_at)}</span>;

/** The status as coloured text. Staff get a menu to change it. */
export function Status({ post, board }: PostProps): React.ReactElement {
  if (!board.isStaff) return <span className={`fb-status is-${post.status}`}>{STATUS_LABEL[post.status] ?? post.status}</span>;
  return (
    <Select value={post.status} onValueChange={(status) => void board.setStatus(post.id, status)}>
      <SelectTrigger className="fb-pick" aria-label="Status"><SelectValue /></SelectTrigger>
      <SelectContent>{(post.type === "suggestion" ? SUGGESTION_STATUSES : BUG_STATUSES).map(({ value, label }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent>
    </Select>
  );
}

function HeartButton({ post, board }: PostProps): React.ReactElement {
  return (
    <button type="button" className="fb-heart" disabled={!board.isMember} aria-pressed={post.is_hearted} aria-label={`Heart ${post.title}`} onClick={() => void board.heart(post.id)}>
      <Heart aria-hidden="true" /><b className="tabular-nums">{post.heart_count}</b>
    </button>
  );
}

/** The text of a post with its steps and its images. */
function PostText({ post }: { post: FeedbackItem }): React.ReactElement {
  const steps = post.extra.steps_to_reproduce;
  return (
    <div className="fb-text">
      <p>{post.description}</p>
      {steps && <div><b>Steps to reproduce</b><p>{steps}</p></div>}
      <AttachmentGrid attachments={post.attachments} />
    </div>
  );
}

function Thread({ post, board }: PostProps): React.ReactElement {
  const [replies, setReplies] = useState<FeedbackReply[] | null>(null);
  const [hasFailed, setFailed] = useState(false);
  useEffect(() => {
    fetch(`${API_URL}/feedback/${post.id}`, { headers: getAuthHeaders() })
      .then((r) => (r.ok ? (r.json() as Promise<FeedbackDetailItem>) : Promise.reject(new Error(`The post answered ${r.status}`))))
      .then((detail) => setReplies(detail.replies))
      .catch((error: unknown) => { console.error(error); setFailed(true); });
  }, [post.id]);
  if (!replies) return <p className="fb-note">{hasFailed ? "Loading failed. Please try again." : "Loading..."}</p>;
  return (
    <ReplyThread
      itemId={post.id} pinnedReply={post.pinned_reply} initialReplies={replies} canReply={board.isMember} canPin={board.isStaff}
      onNewReply={(reply) => { setReplies([...replies, reply]); board.change(post.id, { reply_count: post.reply_count + 1 }); }}
      onPinnedChange={(pinned) => { setReplies(replies.map((one) => ({ ...one, is_pinned: one.id === pinned?.id }))); board.change(post.id, { pinned_reply: pinned }); }}
    />
  );
}

/** A whole post under its title: who, status, text, hearts, edit and all replies. */
export function WholePost({ post, board }: PostProps): React.ReactElement {
  return (
    <div className="fb-whole">
      <p className="fb-meta"><Status post={post} board={board} /><Byline post={post} /></p>
      <PostText post={post} />
      <p className="fb-meta"><HeartButton post={post} board={board} />{post.is_own && post.status === "open" && <Button variant="ghost" size="sm" onClick={() => board.setEditing(post)}>Edit</Button>}</p>
      <Thread key={post.id} post={post} board={board} />
    </div>
  );
}

export function PostDialog({ post, board, onClose }: { post: FeedbackItem | null; board: Board; onClose: () => void }): React.ReactElement {
  return (
    <Dialog open={post !== null && !board.editing} onOpenChange={(isOpen) => !isOpen && !board.editing && onClose()}>
      <DialogContent className="fb-dialog sm:max-w-lg" aria-describedby={undefined}>
        {post && <><DialogHeader><DialogTitle className="font-rs-bold">{post.title}</DialogTitle></DialogHeader><WholePost post={post} board={board} /></>}
      </DialogContent>
    </Dialog>
  );
}
