import { Fragment } from "react";
import { DiscordIcon } from "@/components/layout/FooterIcons";
import { Button } from "@/components/ui/button";
import logo from "@/assets/LogoTSPSmall-320x320.png";

const WORDS = ["Iron", "Foundry"];

function Title(): React.ReactElement {
  return (
    <h1 className="home-title font-rs-bold" aria-label={WORDS.join(" ")}>
      {WORDS.map((word, w) => (
        <Fragment key={word}>
          {w > 0 && " "}
          <span aria-hidden="true">
            {[...word].map((letter, i) => (
              <i key={i} style={{ "--n": i + (w ? WORDS[0]!.length : 0) } as React.CSSProperties}>{letter}</i>
            ))}
          </span>
        </Fragment>
      ))}
    </h1>
  );
}

/** The clan's name, the two links out, and the monogram the stream pours into. */
export function HomeHero(): React.ReactElement {
  return (
    <section className="home-hero">
      <div className="home-hero-text">
        <Title />
        <p className="text-xl text-mk-body">An Ironman focused Mixed PvM Clan</p>
        <div className="flex flex-wrap gap-3 max-md:justify-center">
          <Button asChild size="lg">
            <a href="https://discord.gg/ironfoundry" target="_blank" rel="noopener noreferrer"><DiscordIcon />Join us on Discord</a>
          </Button>
          <Button asChild variant="outline" size="lg">
            <a href="https://wiseoldman.net/groups/9403" target="_blank" rel="noopener noreferrer">
              <img src="https://avatars.githubusercontent.com/u/65183441?v=4" alt="Wise Old Man logo" className="h-5 w-5 rounded-sm" />
              Wise Old Man
            </a>
          </Button>
        </div>
      </div>
      <div className="home-crest" data-knot="pool"><img src={logo} alt="Iron Foundry monogram" /></div>
    </section>
  );
}
