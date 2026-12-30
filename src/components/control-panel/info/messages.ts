import { configApi, type InfoPanelConfig, type PanelMessage, type PanelSection, type SectionType } from "@/api/config";
import { discordApi, type DiscordChannelsResponse } from "@/api/discord";
import type { Savers, Settings } from "../useSettings";
import { makeDefaultSection } from "./sections";

export interface Info { panel: InfoPanelConfig; channels: DiscordChannelsResponse }
export type Part = { settings: Settings<Info> };

export async function loadInfo(): Promise<Info> {
  const [panel, channels] = await Promise.all([configApi.getPanelConfig(), discordApi.getChannels()]);
  return { panel, channels };
}
export const INFO_SAVERS: Savers<Info> = { panel: configApi.updatePanelConfig };

export interface MessageEdits {
  addSection: (type: SectionType) => void;
  edit: (at: number, section: PanelSection) => void;
  move: (at: number, by: -1 | 1) => void;
  removeSection: (at: number) => void;
  remove: () => void;
}

const withMessages = ({ draft: { panel }, change }: Settings<Info>, messages: PanelMessage[]): void => change({ panel: { ...panel, messages } });
export const addMessage = (settings: Settings<Info>): void => withMessages(settings, [...settings.draft.panel.messages, { sections: [] }]);

function moved<T>(list: T[], at: number, by: -1 | 1): T[] {
  const next = [...list];
  const [one] = next.splice(at, 1);
  next.splice(at + by, 0, one!);
  return next;
}

export function messageEdits(settings: Settings<Info>, index: number): MessageEdits {
  const { messages } = settings.draft.panel;
  const { sections } = messages[index]!;
  const set = (next: PanelSection[]): void => withMessages(settings, messages.map((one, i) => (i === index ? { ...one, sections: next } : one)));
  return {
    addSection: (type) => set([...sections, makeDefaultSection(type)]),
    edit: (at, section) => set(sections.map((one, i) => (i === at ? section : one))),
    move: (at, by) => set(moved(sections, at, by)),
    removeSection: (at) => set(sections.filter((_, i) => i !== at)),
    remove: () => withMessages(settings, messages.filter((_, i) => i !== index)),
  };
}
