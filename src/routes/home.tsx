import { useState } from "react";
import { createRoute } from "@tanstack/react-router";
import { rootRoute } from "./__root";
import { useWomStats, useClanStats, useRecentAchievements, useHomeCompetitions } from "@/hooks/useHome";
import { LavaStream } from "@/components/lava/LavaStream";
import { HomeHero } from "@/components/home/HomeHero";
import { RaidSection } from "@/components/home/RaidSection";
import { StatsSection } from "@/components/home/StatsSection";
import { AchievementsSection } from "@/components/home/AchievementsSection";
import { RankSection } from "@/components/home/RankSection";
import { EventBanner } from "@/components/home/EventBanner";
import { CompetitionNotice } from "@/components/home/CompetitionNotice";
import { Slide } from "@/components/home/Slide";
import clanPhoto from "@/assets/clan-photo.png";

export const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});

const CLAN_CARD_URL = "https://osrsclans.cc/embed/clans/ironfoundry/poster";

const WHO_WE_ARE = [
  "Iron Foundry is a community of like-minded Ironmen/Ironwomen in Old School Runescape. We pride ourselves on the varying skill levels and progression levels of our players. Our focus is always creating a fun environment for everyone to relax and enjoy their time in-game.",
  "We have a progression system based on your achievements ingame, a mentorship program to help take any next steps for your account, a dedicated event team, and even just a nice place to bank stand and chat if thats more your style!",
  "No requirements to join! We have a spot for you even if you are just coming off Tutorial Island or rocking Blorva. If you are looking for community to grow with, learn new skills, and make friends join our ranks!",
];

function WhoWeAre(): React.ReactElement {
  return (
    <section className="home-row">
      <div className="home-art" data-knot="">
        <iframe src={CLAN_CARD_URL} width={480} height={270} title="Iron Foundry on OSRS Clans" loading="lazy" className="block max-w-full shrink-0 border-0" />
      </div>
      <Slide className="home-text space-y-4 text-mk-body">
        <h2 className="home-h2 font-rs-bold text-foreground">Who we are</h2>
        {WHO_WE_ARE.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
      </Slide>
    </section>
  );
}

function HomePage(): React.ReactElement {
  const { data: womStats } = useWomStats();
  const { data: clanStats } = useClanStats();
  const { data: achievements = [], isLoading: achievementsLoading } = useRecentAchievements();
  const { data: competitions = [] } = useHomeCompetitions();
  const [compDismissed, setCompDismissed] = useState(false);

  const activeComp = competitions.find((c) => c.status === "ongoing") ?? competitions.find((c) => c.status === "upcoming") ?? null;

  return (
    <div className="lava-page home-page">
      <LavaStream />
      <div className="lava-inner home-sections">
        <HomeHero />
        <section className="home-photo" data-knot=""><img src={clanPhoto} alt="Iron Foundry clan photograph" /></section>
        <section className="home-over space-y-4 empty:hidden">
          {activeComp && !compDismissed && <CompetitionNotice comp={activeComp} onDismiss={() => setCompDismissed(true)} />}
          <EventBanner />
        </section>
        <RaidSection stats={womStats} />
        <StatsSection
          members={womStats?.member_count || null}
          totalXp={womStats?.total_xp || null}
          totalEhb={womStats?.total_ehb || null}
          lootValue={clanStats?.total_gp ?? null}
        />
        <WhoWeAre />
        <RankSection />
        <AchievementsSection achievements={achievements} isLoading={achievementsLoading} />
      </div>
    </div>
  );
}
