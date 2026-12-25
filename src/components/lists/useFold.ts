import { useLayoutEffect, useState, type RefObject } from "react";

/** The space between a box and the fold in px. */
const GAP = 24;

/** The height from the top of a box to the bottom of the window, with the page scrolled to its top, and at least `least` px. */
export function useFold(box: RefObject<HTMLElement | null>, least: number): number | undefined {
  const [height, setHeight] = useState<number | undefined>(undefined);
  useLayoutEffect(() => {
    const page = box.current?.closest("main");
    if (!page) return;
    const measure = (): void => {
      if (!box.current) return;
      const top = box.current.getBoundingClientRect().top - page.getBoundingClientRect().top + page.scrollTop;
      setHeight(Math.max(least, Math.round(page.clientHeight - top - GAP)));
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(page);
    page.querySelectorAll(".lava-inner > *").forEach((part) => watch.observe(part));
    return () => watch.disconnect();
  }, [box, least]);
  return height;
}
