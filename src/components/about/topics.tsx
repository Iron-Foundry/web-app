export interface Topic {
  title: string;
  body: React.ReactElement;
}

export const LEDE = "We're a community-driven clan built for Ironmen and Ironwomen who want to progress, improve, and enjoy every stage of the game together. Whether you're just starting out on your adventures or pushing into endgame PvM, our focus is on supporting your journey with structure, guidance, humour, and a genuinely welcoming environment.";
export const CLOSING = "At our core, we're friendly, welcoming, and always willing to help - with a good sense of humour. Whether you're here to learn, teach, or just enjoy the grind with like-minded players, there's a place for you in Iron Foundry.";

/** The six topics of the page. `TOPIC_ART` holds their art in the same order. */
export const TOPICS: Topic[] = [
  {
    title: "Ranking System",
    body: <><p>Our ranking system is centred around your PvM achievements, giving you clear goals and recognition - both in-game and on Discord - as you advance.</p><p>From early encounters like <b>Obor</b>, all the way through to <b>Hard Mode Theatre of Blood</b>, <b>Challenge Mode Chambers of Xeric</b>, or even those seeking <b>Radiant and Blorva</b> - there's always a next step, and a team ready to help you reach it.</p></>,
  },
  {
    title: "Active Mentor Team",
    body: <p>We pride ourselves on having a fully active mentor team covering all areas of the game. From entry-level bosses to the most challenging content, experienced players are always available to guide, teach, and run content with you.</p>,
  },
  {
    title: "Daily & Weekly Teams",
    body: <><p>We run daily teams for <b>Theatre of Blood</b>, <b>Chambers of Xeric</b>, and <b>Tombs of Amascut</b> - so there's always something to get stuck into.</p><p>We also have weekly outings to the Wilderness as a CC, keeping the clan active and social at every level.</p></>,
  },
  {
    title: "Events & Community",
    body: <p>Our dedicated moderators and events team keep everything running smoothly while organising regular events - such as <b>bingos & frenzies</b> - to keep our community engaged and thriving.</p>,
  },
  {
    title: "Fair & Trustworthy",
    body: <p>We're committed to maintaining a <b>fair and trustworthy player experience</b>, ensuring every member can enjoy the game with confidence and integrity.</p>,
  },
  {
    title: "Always Something On",
    body: <><p>Outside the game, we offer a fully featured clan website and a highly active Discord where members connect and share achievements.</p><p>In-game, our clan chat is always lively - making it easy to find teammates or just hang out.</p></>,
  },
];
