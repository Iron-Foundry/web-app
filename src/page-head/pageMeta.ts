export interface PageMeta {
  title: string;
  description: string;
}

const PAGE_META: Record<string, PageMeta> = {
  "/": {
    title: "Iron Foundry - OSRS Ironman Clan",
    description:
      "Iron Foundry is a social OSRS Ironman clan - mixed PvM, all skill levels welcome. " +
      "Old School RuneScape Ironmen and Ironwomen, come join the forge.",
  },
  "/about": {
    title: "About | Iron Foundry OSRS Ironman Clan",
    description:
      "Meet Iron Foundry - a social OSRS Ironman clan of Ironmen and Ironwomen who love " +
      "mixed PvM in Old School RuneScape.",
  },
  "/rules": {
    title: "Clan Rules | Iron Foundry OSRS Clan",
    description:
      "Iron Foundry's community guidelines. No requirements to join our OSRS Ironman clan - " +
      "just bring good vibes.",
  },
  "/staff": {
    title: "Staff | Iron Foundry OSRS Clan",
    description: "Meet the Iron Foundry staff team keeping our OSRS Ironman clan running.",
  },
  "/events": {
    title: "Events | Iron Foundry OSRS Clan",
    description: "Upcoming and past clan events for Iron Foundry, a social OSRS Ironman clan.",
  },
  "/members": {
    title: "Members Area | Iron Foundry",
    description: "Your Iron Foundry member dashboard.",
  },
  "/competitions": {
    title: "Competitions | Iron Foundry OSRS Clan",
    description: "Active and upcoming clan competitions for Iron Foundry, an OSRS Ironman clan.",
  },
  "/goals": {
    title: "Clan Goals | Iron Foundry OSRS Clan",
    description: "The yearly goals of the members of Iron Foundry, an OSRS Ironman clan.",
  },
  "/calendar": {
    title: "Calendar | Iron Foundry OSRS Clan",
    description: "The dates of all clan events of Iron Foundry, an OSRS Ironman clan.",
  },
  "/leaderboards": {
    title: "Leaderboards | Iron Foundry OSRS Clan",
    description: "Iron Foundry OSRS clan leaderboards - boss kills, collection log, and more.",
  },
};

/** The pages whose sub-pages share their title. */
const SECTIONS = ["/members", "/competitions", "/goals", "/leaderboards"];

export function getMeta(pathname: string): PageMeta {
  const section = SECTIONS.find((path) => pathname.startsWith(path));
  return PAGE_META[section ?? pathname] ?? PAGE_META["/"]!;
}
