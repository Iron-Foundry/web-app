const EMBERS = 30;

/** The dark air of Rules and About: slow embers and a glow that swells. It stays with the window while the page scrolls. */
export function Air(): React.ReactElement {
  return (
    <div className="air" aria-hidden="true">
      <div className="air-window">
        <div className="photo-glow" />
        <div className="embers">
          {Array.from({ length: EMBERS }, (_, i) => {
            const long = 11 + ((i * 17) % 10);
            return <i key={i} style={{ left: `${(i * 37 + 11) % 100}%`, "--size": `${0.15 + ((i * 7) % 4) * 0.07}rem`, "--sway": `${((i * 29) % 11) - 5}rem`, "--long": `${long}s`, "--late": `${-((i * 41) % (long * 10)) / 10}s` } as React.CSSProperties} />;
          })}
        </div>
      </div>
    </div>
  );
}
