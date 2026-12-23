import { useEffect, useRef, useState } from "react";

const SHARE = 0.2;

/** Whether an element has come into view. It stays true from then on. */
export function useSeen<T extends HTMLElement>(): [React.RefObject<T | null>, boolean] {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!ref.current || seen) return;
    const watcher = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) setSeen(true);
    }, { threshold: SHARE });
    watcher.observe(ref.current);
    return () => watcher.disconnect();
  }, [seen]);
  return [ref, seen];
}
