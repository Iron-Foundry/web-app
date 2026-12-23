import { useState } from "react";

/** The image and the name of a boss or a skill. An image that does not load leaves its space empty. */
export function SubjectName({ image, name }: { image: string | null; name: string }): React.ReactElement {
  const [hasFailed, setFailed] = useState(false);
  return (
    <span className="ranking-subject">
      {image && !hasFailed ? <img src={image} alt={name} loading="lazy" onError={() => setFailed(true)} /> : <i />}
      {name}
    </span>
  );
}

interface BreakdownTableProps {
  title: string;
  heads: string[];
  rows: { key: string; subject: React.ReactElement; values: string[] }[];
}

/** One table of a points breakdown. On a phone each row stacks, so each cell carries its own heading. */
export function BreakdownTable({ title, heads, rows }: BreakdownTableProps): React.ReactElement | null {
  if (!rows.length) return null;
  return (
    <section>
      <h3 className="font-rs-bold">{title}</h3>
      <table>
        <thead><tr>{heads.map((head) => <th key={head}>{head}</th>)}</tr></thead>
        <tbody>
          {rows.map(({ key, subject, values }) => (
            <tr key={key}>
              <td>{subject}</td>
              {values.map((value, i) => <td key={heads[i + 1]} data-label={heads[i + 1]}>{value}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
