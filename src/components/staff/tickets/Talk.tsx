import { useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Paperclip } from "lucide-react";
import { wantsReducedMotion } from "@/lib/reducedMotion";
import { fmtTime, isImageAttachment } from "./format";
import { splitMatches } from "./matches";
import { TranscriptView } from "./TranscriptView";
import type { Attachment, Transcript, TranscriptEntry } from "./types";

interface Props {
  transcript: Transcript;
  firstId: number | null;
  search: string;
}

function File({ file }: { file: Attachment }): React.ReactElement {
  return <a href={file.url} target="_blank" rel="noopener noreferrer">{isImageAttachment(file) ? <img src={file.url} alt={file.filename} /> : <><Paperclip aria-hidden="true" />{file.filename}</>}</a>;
}

function Message({ entry, search, isFirst }: { entry: TranscriptEntry; search: string; isFirst: boolean }): React.ReactElement {
  return (
    <li data-bot={entry.author_is_bot || undefined}>
      <img src={entry.author_avatar_url} alt={`${entry.author_display_name} avatar`} onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />
      <div>
        <p className="fb-meta"><b>{entry.author_display_name}</b>{entry.author_is_bot && <span>BOT</span>}{isFirst && <span>First reply</span>}<span>{fmtTime(entry.timestamp)}</span></p>
        {entry.content && <p>{splitMatches(entry.content, search).map(({ text, isMatch }, i) => (isMatch ? <mark key={i}>{text}</mark> : text))}</p>}
        {entry.attachments.map((file) => <File key={file.filename} file={file} />)}
      </div>
    </li>
  );
}

/** Scrolls the box around the messages, and never the page. */
function showMark(mark: HTMLElement): void {
  const box = mark.closest<HTMLElement>(".vl-box, [role=dialog]");
  if (!box) return;
  box.scrollBy({ top: mark.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight / 2, behavior: wantsReducedMotion() ? "auto" : "smooth" });
}

function Steps({ count, at, onStep }: { count: number; at: number; onStep: (at: number) => void }): React.ReactElement {
  return (
    <p className="sf-steps">
      <span>{at < 0 ? `${count} found` : `${at + 1} of ${count}`}</span>
      <button type="button" aria-label="Previous match" onClick={() => onStep(at <= 0 ? count - 1 : at - 1)}><ChevronUp aria-hidden /></button>
      <button type="button" aria-label="Next match" onClick={() => onStep((at + 1) % count)}><ChevronDown aria-hidden /></button>
    </p>
  );
}

/** The messages of a ticket. A search marks its words in them, with steps from match to match. A search that matched something else leaves them as they are. */
export function Talk({ transcript, firstId, search }: Props): React.ReactElement {
  const list = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(-1);
  const count = useMemo(() => transcript.entries.reduce((sum, entry) => sum + splitMatches(entry.content, search).filter(({ isMatch }) => isMatch).length, 0), [transcript, search]);
  if (!count) return <div className="sf-talk"><TranscriptView transcript={transcript} firstResponderMessageId={firstId} /></div>;
  const step = (next: number): void => {
    const marks = Array.from(list.current?.querySelectorAll("mark") ?? []);
    marks.forEach((mark, i) => mark.toggleAttribute("data-at", i === next));
    if (marks[next]) showMark(marks[next]);
    setAt(next);
  };
  return (
    <div className="sf-found">
      <Steps count={count} at={at} onStep={step} />
      <ul ref={list} className="ar-talk">{transcript.entries.map((entry) => <Message key={entry.message_id} entry={entry} search={search} isFirst={entry.message_id === firstId} />)}</ul>
    </div>
  );
}
