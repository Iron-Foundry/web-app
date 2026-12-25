import { useEffect, useRef, useState } from "react";
import clanPhoto from "@/assets/clan-photo.png";
import { Air } from "@/components/lava/Air";
import { openFigureYard } from "@/components/lava/figureYard";
import { HotTitle } from "@/components/lava/HotTitle";
import { TOPIC_ART, type TopicArt } from "./topicArt";
import { CLOSING, LEDE, TOPICS } from "./topics";

function Art({ figures, images, hasFigures }: TopicArt & { hasFigures: boolean }): React.ReactElement | null {
  const showsFigures = hasFigures && figures.length > 0;
  if (!showsFigures && !images.length) return null;
  return (
    <div className="models">
      {showsFigures && <canvas role="img" aria-label={figures.map(({ alt }) => alt).join(", ")} />}
      {images.map(({ src, alt }) => <img key={alt} src={src} alt={alt} />)}
    </div>
  );
}

/** The clan photo, and the topics in two columns, each under its 3D figures. A browser without WebGL shows the texts alone. */
export function AboutPage(): React.ReactElement {
  const texts = useRef<HTMLDivElement>(null);
  const [hasFigures, setHasFigures] = useState(true);
  useEffect(() => {
    const yard = openFigureYard();
    if (!yard) return setHasFigures(false);
    const rows = TOPIC_ART.filter(({ figures }) => figures.length > 0);
    texts.current?.querySelectorAll("canvas").forEach((canvas, i) => void yard.add(canvas, rows[i]!.figures));
    return () => yard.dispose();
  }, []);
  return (
    <div className="lava-page home-page info is-about">
      <div className="photo"><img src={clanPhoto} alt="Iron Foundry clan photograph" /></div>
      <Air />
      <div className="lava-inner">
        <header className="photo-head"><HotTitle words={["About", "Us"]} /><p>{LEDE}</p></header>
        <div ref={texts} className="photo-texts has-figures is-two">
          {TOPICS.map(({ title, body }, i) => (
            <section key={title}><Art {...TOPIC_ART[i]!} hasFigures={hasFigures} /><div><h2 className="font-rs-bold">{title}</h2>{body}</div></section>
          ))}
          <section className="is-last"><div><h2 className="font-rs-bold">No matter your level</h2><p>{CLOSING}</p></div></section>
        </div>
      </div>
    </div>
  );
}
