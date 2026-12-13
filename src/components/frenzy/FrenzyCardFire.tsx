import { FIRE_EMBERS, FIRE_TONGUES } from "@/lib/frenzyFireLayout";

/** The fire on the bottom edge of a card with Frenzy active. The card carries `frenzy-fire`. */
export function FrenzyCardFire(): React.ReactElement {
  return (
    <span className="frenzy-fire-layer" aria-hidden="true">
      <span className="frenzy-fire-glow" />
      {FIRE_TONGUES.map((t) => (
        <span key={t.x} className="frenzy-fire-tongue" style={{ "--x": t.x, "--w": t.w, "--h": t.h, "--t": t.t, "--d": t.d } as React.CSSProperties} />
      ))}
      <span className="frenzy-fire-edge" />
      {FIRE_EMBERS.map((e) => (
        <span
          key={`${e.x}-${e.t}`}
          className="frenzy-fire-ember"
          style={{ "--x": e.x, "--s": e.s, "--t": e.t, "--d": e.d, "--dx": e.dx, "--rise": e.rise } as React.CSSProperties}
        />
      ))}
    </span>
  );
}
