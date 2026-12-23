import { useEffect, useRef } from "react";
import { wantsReducedMotion } from "@/lib/reducedMotion";
import { knotsOf, paintTiles, type PageKnot } from "./tiles";

const SETTLE_MS = 120;
const BURST_MS = 1300;
const SPARKS = 10;

function sparksAt(layer: HTMLElement, knot: PageKnot): void {
  const burst = document.createElement("span");
  burst.className = "lava-burst";
  burst.style.cssText = `left:${knot.x}px;top:${knot.y}px`;
  for (let i = 0; i < SPARKS; i += 1) {
    const spark = document.createElement("i");
    const across = (Math.random() - 0.5) * (120 + knot.reach);
    spark.style.cssText = `--x:${across.toFixed(0)}px;--y:${(-50 - Math.random() * 110).toFixed(0)}px;--d:${(Math.random() * 120).toFixed(0)}ms`;
    burst.append(spark);
  }
  layer.append(burst);
  setTimeout(() => burst.remove(), BURST_MS);
}

/** Paints the stream behind `page`, again on each change of its layout. Returns the stop. */
function runStream(page: HTMLElement, layer: HTMLElement, tiles: HTMLElement): () => void {
  let paintedFor = "";
  let knots: PageKnot[] = [];
  let waiting: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;

  const struck = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      struck.unobserve(target);
      const knot = knots.find((k) => k.node === target);
      if (knot) sparksAt(layer, knot);
    }
  }, { rootMargin: "0px 0px -26% 0px", threshold: 0.9 });

  const seen = new WeakSet<HTMLElement>();
  const watchPools = (): void => {
    if (wantsReducedMotion()) return;
    for (const { node, pool } of knots) {
      if (!pool || seen.has(node)) continue;
      seen.add(node);
      struck.observe(node);
    }
  };

  const lay = (): void => {
    if (stopped) return;
    knots = knotsOf(page);
    const layout = JSON.stringify([page.offsetWidth, ...knots.map((k) => [Math.round(k.x), Math.round(k.y)])]);
    if (layout === paintedFor) return;
    paintedFor = layout;
    tiles.replaceChildren(...paintTiles(page, knots));
    layer.classList.add("is-painted");
    watchPools();
  };

  const resized = new ResizeObserver(() => {
    clearTimeout(waiting);
    waiting = setTimeout(lay, SETTLE_MS);
  });
  void document.fonts.ready.then(() => {
    if (stopped) return;
    lay();
    resized.observe(page);
  });
  return () => {
    stopped = true;
    clearTimeout(waiting);
    resized.disconnect();
    struck.disconnect();
    tiles.replaceChildren();
  };
}

/** A stream of lava behind a page. It runs through each box of the page that carries `data-knot`, and pools where the value is "pool". */
export function LavaStream(): React.ReactElement {
  const layer = useRef<HTMLDivElement>(null);
  const tiles = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const page = layer.current?.parentElement;
    if (!page || !layer.current || !tiles.current) return;
    return runStream(page, layer.current, tiles.current);
  }, []);
  return (
    <div ref={layer} className="lava-stream" aria-hidden="true">
      <div ref={tiles} className="lava-tiles" />
      <div className="lava-cool" />
      <div className="lava-tip" />
    </div>
  );
}
