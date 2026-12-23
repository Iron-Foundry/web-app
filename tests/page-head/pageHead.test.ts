import { expect, test } from "bun:test";
import { cardAddress } from "@/page-head/cardAddress";
import { buildOgTags, type PageContext } from "@/page-head/pageHead";

const PAGE: PageContext = { siteUrl: "https://ironfoundry.cc", pathname: "/", epoch: 5 };

test.each([
  ["/", false, "home.gif"],
  ["/rules", false, "rules.gif"],
  ["/leaderboards", false, "leaderboard/pb.gif"],
  ["/leaderboards/clog", false, "leaderboard/clog.gif"],
  ["/competitions", false, "competition.gif"],
  ["/competitions/7", true, "competition/7.gif"],
  ["/competitions/7", false, "competition.gif"],
  ["/resources", false, "page/resources.gif"],
  ["/resources/a%20b", false, "content/resource/a%20b.gif"],
  ["/plugins/loot", false, "content/plugin/loot.gif"],
  ["/activities/frenzy/players", false, "page/frenzy.gif"],
  ["/members/tickets", false, "page/members.gif"],
  ["/no-such-page", false, "home.gif"],
])("%s (known competition: %p) shows %s", (pathname, isKnown, address) => {
  expect(cardAddress(pathname, isKnown)).toBe(address);
});

test("a page describes its moving card", () => {
  const tags = buildOgTags(PAGE);
  expect(tags).toContain('<meta property="og:image" content="https://ironfoundry.cc/embed/home.gif?t=5">');
  expect(tags).toContain('<meta property="og:image:type" content="image/gif">');
  expect(tags).toContain('<meta name="twitter:card" content="summary_large_image">');
});

test("a competition title is escaped", () => {
  const comp = { id: 7, title: 'Zulrah <"1">', metric: "zulrah", metrics: [], status: "ongoing" as const, startsAt: "", endsAt: "" };
  const tags = buildOgTags({ ...PAGE, pathname: "/competitions/7", comp });
  expect(tags).toContain("<title>Zulrah &lt;&quot;1&quot;&gt; | Iron Foundry</title>");
  expect(tags).toContain("/embed/competition/7.gif?t=5");
});
