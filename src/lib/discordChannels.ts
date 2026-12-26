import type { DiscordChannelsResponse } from "@/api/discord";

/** The channel as Discord writes it, such as `#general`. An unknown channel keeps its id. */
export function channelLabel(id: string, { categories, uncategorized }: DiscordChannelsResponse): string {
  const channel = [...uncategorized, ...categories.flatMap((category) => category.channels)].find((one) => one.id === id);
  return channel ? `#${channel.name}` : id;
}
