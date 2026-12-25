import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

interface Props {
  box?: RefObject<HTMLDivElement | null>;
  /** Stays in view above the content. */
  head?: ReactNode;
  /** The greatest height in px. Without it, a stylesheet sets the height. */
  fold?: number;
  children: ReactNode;
}

/** Moves the box by most of its height, so that the last line in view stays in view. */
function scrollPage(box: HTMLElement | null, way: 1 | -1): void {
  const isCalm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  box?.scrollBy({ top: way * box.clientHeight * 0.8, behavior: isCalm ? "auto" : "smooth" });
}

/** A box with its own scroll. An edge that hides content fades out and shows a chevron that scrolls. */
export function ScrollBox({ box, head, fold, children }: Props): React.ReactElement {
  const own = useRef<HTMLDivElement>(null);
  const host = box ?? own;
  const top = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [hasAbove, setAbove] = useState(false);
  const [hasBelow, setBelow] = useState(false);
  const [headHeight, setHeadHeight] = useState(0);
  const check = (): void => {
    if (!host.current) return;
    const { scrollTop, scrollHeight, clientHeight } = host.current;
    setAbove(scrollTop > 1);
    setBelow(scrollHeight - clientHeight - scrollTop > 1);
    setHeadHeight(top.current?.offsetHeight ?? 0);
  };
  useLayoutEffect(() => {
    check();
    const watch = new ResizeObserver(check);
    for (const part of [host.current, inner.current, top.current]) if (part) watch.observe(part);
    return () => watch.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="vl-scroll" style={{ "--head": `${headHeight}px` } as CSSProperties}>
      <div ref={host} className="vl-box" data-above={hasAbove || undefined} data-below={hasBelow || undefined} onScroll={check} style={{ "--fold": fold && `${fold}px` } as CSSProperties}>
        {head && <div ref={top} className="vl-head">{head}</div>}
        <div ref={inner}>{children}</div>
      </div>
      {hasAbove && <button type="button" tabIndex={-1} className="vl-hint is-up" onClick={() => scrollPage(host.current, -1)}><ChevronUp aria-hidden /><span className="sr-only">Scroll up</span></button>}
      {hasBelow && <button type="button" tabIndex={-1} className="vl-hint is-down" onClick={() => scrollPage(host.current, 1)}><ChevronDown aria-hidden /><span className="sr-only">Scroll down</span></button>}
    </div>
  );
}
