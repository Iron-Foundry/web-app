import { EditFeedbackDialog } from "@/components/feedback/EditFeedbackDialog";
import { SubmitFeedbackDialog } from "@/components/feedback/SubmitFeedbackDialog";
import { UnderlineTabs } from "@/components/layout/UnderlineTabs";
import type { FeedbackType } from "@/lib/feedbackDraft";
import { HotTitle } from "@/components/lava/HotTitle";
import { NpcFigure, type NpcPlan } from "@/components/lava/NpcFigure";
import type { Board } from "./useBoard";

export const FIGURES: Record<FeedbackType, NpcPlan> = {
  suggestion: { npc: 2108, idle: 813, tall: 2, name: "The Wise Old Man" },
  bug: { npc: 955, idle: 6218, tall: 1.45, name: "A Kalphite Worker" },
};

export function EditDialog({ board: { editing, setEditing, change } }: { board: Board }): React.ReactElement | null {
  return editing && <EditFeedbackDialog item={editing} onSaved={(item) => change(item.id, item)} onClose={() => setEditing(null)} />;
}

/** The title with its figure, the two post types and the way to submit. */
export function Head({ board }: { board: Board }): React.ReactElement {
  const { type, setType, isMember, add } = board;
  return (
    <>
      <header className="fb-head">
        <div>
          <HotTitle words={["Feedback", "Board"]} />
          <p className="info-lede">{`Community suggestions and bug reports.${isMember ? "" : " Log in to submit or react."}`}</p>
        </div>
        <NpcFigure key={type} {...FIGURES[type]} />
      </header>
      <div className="fb-bar">
        <UnderlineTabs label="Feedback type" tabs={[{ value: "suggestion", label: "Suggestions" }, { value: "bug", label: "Bug Reports" }]} value={type} onChange={setType} />
        {isMember && <SubmitFeedbackDialog type={type} onSubmitted={add} />}
      </div>
      <EditDialog board={board} />
    </>
  );
}

/** What the page shows while it has no posts, or nothing when it has them. */
export function BoardNote({ board: { type, active, isLoading, hasFailed } }: { board: Board }): React.ReactElement | null {
  if (isLoading) return <p className="fb-note">Loading...</p>;
  if (hasFailed) return <p className="fb-note">Loading failed. Please try again.</p>;
  return active.length ? null : <p className="fb-note">No {type === "suggestion" ? "suggestions" : "bug reports"} yet.</p>;
}
