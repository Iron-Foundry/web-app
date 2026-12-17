import { useLayoutEffect, useState, type RefObject } from "react";

/** The top of the row after the first `rows`, or undefined when the list holds no more rows. */
export function firstRowsHeight(rowTops: number[], rows: number): number | undefined {
  return rowTops[rows];
}

/**
 * The height of a list's first `rows` children, measured again when the list resizes
 * or `itemCount` changes. The list must be positioned, so each child's offsetTop counts from it.
 */
export function useFirstRowsHeight(
  list: RefObject<HTMLElement | null>,
  rows: number,
  itemCount: number,
): number | undefined {
  const [height, setHeight] = useState<number | undefined>(undefined);
  useLayoutEffect(() => {
    const element = list.current;
    if (!element) return;
    const measure = (): void => {
      const tops = Array.from(element.children, (child) => (child as HTMLElement).offsetTop);
      setHeight(firstRowsHeight(tops, rows));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [list, rows, itemCount]);
  return height;
}
