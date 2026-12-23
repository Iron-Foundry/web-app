import { useEffect, useState } from "react";
import { useSeen } from "@/hooks/useSeen";
import { wantsReducedMotion } from "@/lib/reducedMotion";

const COUNT_MS = 1100;

interface CountUpProps {
  value: number | null;
  format: (value: number) => string;
}

/** A figure that counts up from zero once, when it is in view. A figure that did not arrive shows a dash. */
export function CountUp({ value, format }: CountUpProps): React.ReactElement {
  const [ref, seen] = useSeen<HTMLSpanElement>();
  const [share, setShare] = useState(0);
  const ready = seen && value !== null;

  useEffect(() => {
    if (!ready) return;
    if (wantsReducedMotion()) {
      setShare(1);
      return;
    }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number): void => {
      const progress = Math.min(1, Math.max(0, (now - start) / COUNT_MS));
      setShare(1 - (1 - progress) ** 4);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [ready]);

  return <span ref={ref}>{value === null ? "-" : format(value * share)}</span>;
}
