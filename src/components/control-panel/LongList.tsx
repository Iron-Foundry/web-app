import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { VirtualLines } from "@/components/lists/VirtualLines";

export interface Line { key: string; body: ReactNode }

interface ListProps {
  lines: Line[];
  /** The usual height of a line in px. */
  size: number;
  head?: ReactNode;
  openKey?: string | null;
  listKey?: string;
  fetchMore?: () => void;
}

/** Lines of any kind in the product's virtual scroll box: headings, rows and buttons. The box ends at the fold. */
export const LongList = ({ lines, ...rest }: ListProps): React.ReactElement => (
  <VirtualLines items={lines} keyOf={(line) => line.key} {...rest}>{(line) => line.body}</VirtualLines>
);

export const headingLine = (name: string, extra?: ReactNode): Line => ({ key: `heading-${name}`, body: <div className="cp-line-head"><h2 className="font-rs-bold">{name}</h2>{extra}</div> });

type GridProps = Pick<ListProps, "size" | "listKey" | "fetchMore"> & {
  cards: Line[];
  /** The least width of a card in px. */
  least: number;
};

/** Cards in a virtual scroll box, with as many in a row as the width holds. */
export function LongGrid({ cards, least, ...rest }: GridProps): React.ReactElement {
  const place = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(1);
  useLayoutEffect(() => {
    const watch = new ResizeObserver(([entry]) => setCount(Math.max(1, Math.floor(entry!.contentRect.width / least))));
    watch.observe(place.current!);
    return () => watch.disconnect();
  }, [least]);
  const rows = Array.from({ length: Math.ceil(cards.length / count) }, (_, i): Line => {
    const row = cards.slice(i * count, (i + 1) * count);
    return { key: row[0]!.key, body: <div className="cp-card-row" style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}>{row.map((card) => <div key={card.key}>{card.body}</div>)}</div> };
  });
  return <div ref={place}><LongList lines={rows} {...rest} /></div>;
}
