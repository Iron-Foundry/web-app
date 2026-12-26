import { expect, test } from "bun:test";
import { channelLabel } from "@/lib/discordChannels";

const CHANNELS = {
  uncategorized: [{ id: "1", name: "welcome", type: 0 }],
  categories: [{ id: "9", name: "Clan", channels: [{ id: "2", name: "general", type: 0 }] }],
};

test.each([["1", "#welcome"], ["2", "#general"], ["3", "3"]])("channel %s shows as %s", (id, label) => {
  expect(channelLabel(id, CHANNELS)).toBe(label);
});
