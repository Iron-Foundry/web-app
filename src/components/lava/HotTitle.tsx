/** A page title in the hot letters of Home. */
export function HotTitle({ words }: { words: [string, string] }): React.ReactElement {
  return (
    <h1 className="home-title font-rs-bold" aria-label={words.join(" ")}>
      {words.map((word, w) => (
        <span key={word} aria-hidden="true">
          {[...word].map((letter, i) => <i key={i} style={{ "--n": i + (w ? words[0].length : 0) } as React.CSSProperties}>{letter}</i>)}
        </span>
      ))}
    </h1>
  );
}
