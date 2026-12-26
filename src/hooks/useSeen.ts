import { useEffect, useRef, useState } from "react";

const SHARE = 0.2;

/** Whether `share` of an element has come into view. It stays true from then on. */
export function useSeen<T extends HTMLElement>(share: number = SHARE): [React.RefObject<T | null>, boolean] {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!ref.current || seen) return;
    const watcher = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) setSeen(true);
    }, { threshold: share });
    watcher.observe(ref.current);
    return () => watcher.disconnect();
  }, [seen, share]);
  return [ref, seen];
}
