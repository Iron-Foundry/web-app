import { EditDialog, FIGURES } from "@/components/feedback/BoardHead";
import { ReaderBoard } from "@/components/feedback/ReaderBoard";
import { SubmitFeedbackDialog } from "@/components/feedback/SubmitFeedbackDialog";
import { useBoard } from "@/components/feedback/useBoard";
import type { FeedbackType } from "@/lib/feedbackDraft";
import { AreaHead } from "./AreaHead";

const COPY: Record<FeedbackType, { title: string; lede: string; list: string }> = {
  suggestion: { title: "Suggestions", lede: "Share ideas to improve the clan.", list: "All Suggestions" },
  bug: { title: "Bug Reports", lede: "Report issues and bugs you encounter.", list: "All Bug Reports" },
};

/** The suggestions or the bug reports of the Feedback Board, with the way to submit one. */
export function Posts({ type }: { type: FeedbackType }): React.ReactElement {
  const board = useBoard(type);
  const { title, lede, list } = COPY[type];
  const head = (
    <>
      <AreaHead title={title} lede={lede} figure={FIGURES[type]} />
      <div className="fb-bar"><h2 className="font-rs-bold pb-2 text-xl text-foreground">{list}</h2><SubmitFeedbackDialog type={type} onSubmitted={board.add} /></div>
      <EditDialog board={board} />
    </>
  );
  return <ReaderBoard board={board} head={head} />;
}
