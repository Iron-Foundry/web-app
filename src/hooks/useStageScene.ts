import { useEffect, useRef, useState } from "react";
import { stageFont } from "@/components/leaderboards/stage/shapes";
import { useTheme } from "@/context/ThemeContext";

interface StageScene<T> {
  /** An empty box. The scene owns what is in it. */
  host: React.RefObject<HTMLDivElement | null>;
  scene: T | null;
  /** The browser gave no 3D canvas. */
  hasFailed: boolean;
}

/** Builds a 3D scene in a box, builds it again when `key` or the theme changes, and frees it with the component. A null key builds nothing. */
export function useStageScene<T extends { dispose: () => void }>(build: (host: HTMLElement) => T, key: unknown): StageScene<T> {
  const { theme } = useTheme();
  const host = useRef<HTMLDivElement>(null);
  const latest = useRef(build);
  latest.current = build;
  const [scene, setScene] = useState<T | null>(null);
  const [hasFailed, setFailed] = useState(false);

  useEffect(() => {
    if (key === null) return;
    let [isStopped, made]: [boolean, T | null] = [false, null];
    const start = (): void => {
      if (isStopped || !host.current) return;
      try {
        made = latest.current(host.current);
        setScene(() => made);
        setFailed(false);
      } catch (error) {
        console.warn("The 3D scene did not start", error);
        setFailed(true);
      }
    };
    stageFont().then(start, start);
    return () => {
      isStopped = true;
      made?.dispose();
      setScene(null);
    };
  }, [key, theme]);

  return { host, scene, hasFailed };
}
