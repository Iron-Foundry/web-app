import { useId, useLayoutEffect, useRef, useState } from "react";
import type { Drawing } from "./flowShapes";

interface FlowProps {
  /** Measures the parent of the drawing and gives its lines. Keep it stable: a new one draws again. */
  draw: (box: HTMLElement) => Drawing;
}

const EMPTY: Drawing = { width: 1, height: 1, solid: [], lying: [], open: [], full: [0, 1] };
const LIGHT = 220;

/** The curved lines behind the text of its parent. The outlines join into one opaque piece, so no overlap shows. It draws again when the parent changes size. */
export function Flow({ draw }: FlowProps): React.ReactElement {
  const ref = useRef<SVGSVGElement>(null);
  const id = useId().replace(/\W/g, "");
  const [{ width, height, solid, lying, open, full }, setDrawing] = useState(EMPTY);
  useLayoutEffect(() => {
    const box = ref.current?.parentElement;
    if (!box) return;
    const watch = new ResizeObserver(() => setDrawing(draw(box)));
    watch.observe(box);
    return () => watch.disconnect();
  }, [draw]);
  const area = { x: -10, y: -10, width: width + 20, height: height + 20 };
  return (
    <svg ref={ref} className="flow" aria-hidden="true" style={{ "--far": `${height}px` } as React.CSSProperties}>
      <defs>
        <linearGradient id={`${id}-heat`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2={height}><stop className="is-hot" /><stop offset="0.5" className="is-warm" /><stop offset="1" className="is-cold" /></linearGradient>
        <linearGradient id={`${id}-ends`} gradientUnits="userSpaceOnUse" x1="0" x2={width} y1="0" y2="0"><stop stopColor="#fff" stopOpacity={full[0] > 0 ? 0 : 1} /><stop offset={full[0]} stopColor="#fff" /><stop offset={full[1]} stopColor="#fff" /><stop offset="0.95" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <linearGradient id={`${id}-light`} x1="0" x2="0" y1="0" y2="1"><stop className="is-light" stopOpacity="0" /><stop offset="0.5" className="is-light" /><stop offset="1" className="is-light" stopOpacity="0" /></linearGradient>
        <mask id={`${id}-mask`} maskUnits="userSpaceOnUse" {...area}><rect {...area} fill={`url(#${id}-ends)`} /></mask>
        <clipPath id={`${id}-clip`}><path d={solid.join("")} /></clipPath>
      </defs>
      <path d={lying.join("")} fill={`url(#${id}-heat)`} mask={`url(#${id}-mask)`} />
      <path d={solid.join("")} fill={`url(#${id}-heat)`} />
      <g clipPath={`url(#${id}-clip)`}><rect className="flow-light" x={area.x} y={-LIGHT} width={area.width} height={LIGHT} fill={`url(#${id}-light)`} /></g>
      <path d={open.join("")} className="is-open" />
    </svg>
  );
}
