import { useEffect, useRef, type ReactNode } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { ScrollBox } from "./ScrollBox";
import { useFold } from "./useFold";

/** The least height of the box in px, for a window where the list starts close to the fold. */
const LEAST = 352;

interface Props<T> {
  items: T[];
  keyOf: (item: T) => string;
  /** The usual height of a line in px. Each line is measured when it is drawn. */
  size: number;
  children: (item: T) => ReactNode;
  /** Stays in view above the lines. */
  head?: ReactNode;
  /** The line to keep in view. */
  openKey?: string | null;
  /** A change of it starts the list at its top. Without it, another set or order of lines does. */
  listKey?: string;
  /** Asks for the lines after the last one, when the last one is drawn. */
  fetchMore?: () => void;
}

/** A long list in its own scroll box, with only the lines in view drawn. The box ends at the fold, or fills its place beside a panel (`.vl-fill`). */
export function VirtualLines<T>({ items, keyOf, size, children, head, openKey, listKey, fetchMore }: Props<T>): React.ReactElement {
  const box = useRef<HTMLDivElement>(null);
  const fold = useFold(box, LEAST);
  const lines = useVirtualizer({ count: items.length, estimateSize: () => size, getScrollElement: () => box.current, getItemKey: (i) => keyOf(items[i]!), overscan: 3 });
  /* Another set or order of lines starts at its top. The same lines in a new array keep their place. */
  const order = listKey ?? items.map(keyOf).join("\n");
  useEffect(() => { if (box.current) box.current.scrollTop = 0; }, [order]);
  const isAtEnd = lines.getVirtualItems().at(-1)?.index === items.length - 1;
  useEffect(() => {
    if (isAtEnd) fetchMore?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAtEnd, items.length]);
  /* The box can change its height with the open line, and that line stays in view. */
  const shownHeight = lines.scrollRect?.height;
  useEffect(() => {
    const at = openKey ? items.findIndex((item) => keyOf(item) === openKey) : -1;
    if (at >= 0) lines.scrollToIndex(at, { align: "auto" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openKey, shownHeight]);
  return (
    <ScrollBox box={box} head={head} fold={fold}>
      <ul className="vl-lines" style={{ height: lines.getTotalSize() }}>
        {lines.getVirtualItems().map(({ key, index, start }) => <li key={key} data-index={index} ref={lines.measureElement} aria-setsize={items.length} aria-posinset={index + 1} style={{ transform: `translateY(${start}px)` }}>{children(items[index]!)}</li>)}
      </ul>
    </ScrollBox>
  );
}
