import type { ComponentType } from "react";
import { StaffTileracePage } from "@/routes/members/config/tilerace";
import { TileRepositoryPage } from "@/routes/members/config/tile-repository";
import type { PermAction } from "@/types/permissions";
import { AssetManagerPage } from "./assets/AssetManagerPage";
import { BadgesPage } from "./badges/BadgesPage";
import { StaffCompetitionsPage } from "./competitions/StaffCompetitionsPage";
import { RuneliteConfigsPage } from "./configs/RuneliteConfigsPage";
import { StaffContentPage } from "./content/StaffContentPage";
import { DiscordConfigPage } from "./discord/DiscordConfigPage";
import { StaffFrenzyPage } from "./frenzy/StaffFrenzyPage";
import { PanelConfigPage } from "./info/PanelConfigPage";
import { PermissionsPage } from "./permissions/PermissionsPage";
import { RankingPage } from "./ranking/RankingPage";
import { RankMappingsPage } from "./ranks/RankMappingsPage";
import { ReferenceDataPage } from "./reference/ReferenceDataPage";
import { ServicesPage } from "./services/ServicesPage";
import { TicketConfigPage } from "./tickets/TicketConfigPage";

export const CONFIG_GROUPS = ["Site Config", "Discord Config", "Events & Competitions", "Components & Content"] as const;

export type ConfigGroup = (typeof CONFIG_GROUPS)[number];

export interface ConfigPage {
  /** The last part of the page's address. */
  id: string;
  label: string;
  pageId: string;
  group: ConfigGroup;
  Component: ComponentType;
}

export const CONFIG_PAGES: ConfigPage[] = [
  { id: "permissions", label: "Permissions", pageId: "staff.permissions", group: "Site Config", Component: PermissionsPage },
  { id: "ranking", label: "Ranking", pageId: "staff.ranking", group: "Site Config", Component: RankingPage },
  { id: "services", label: "Services", pageId: "staff.services", group: "Site Config", Component: ServicesPage },

  { id: "discord-config", label: "Discord Config", pageId: "staff.discord-config", group: "Discord Config", Component: DiscordConfigPage },
  { id: "rank-mappings", label: "Rank Mappings", pageId: "staff.rank-mappings", group: "Discord Config", Component: RankMappingsPage },
  { id: "ticket-config", label: "Ticket Config", pageId: "staff.ticket-config", group: "Discord Config", Component: TicketConfigPage },
  { id: "panel", label: "Info Panel", pageId: "staff.panel", group: "Discord Config", Component: PanelConfigPage },

  { id: "competitions", label: "Competitions", pageId: "staff.competitions", group: "Events & Competitions", Component: StaffCompetitionsPage },
  { id: "frenzy", label: "PVM Frenzy", pageId: "frenzy.admin", group: "Events & Competitions", Component: StaffFrenzyPage },
  { id: "tilerace", label: "Tile Race", pageId: "tilerace.admin", group: "Events & Competitions", Component: StaffTileracePage },
  { id: "tile-repository", label: "Tile Repository", pageId: "staff.tile-repository", group: "Events & Competitions", Component: TileRepositoryPage },

  { id: "content", label: "Content", pageId: "staff.content", group: "Components & Content", Component: StaffContentPage },
  { id: "assets", label: "Asset Library", pageId: "staff.assets", group: "Components & Content", Component: AssetManagerPage },
  { id: "badges", label: "Badges", pageId: "staff.badges", group: "Components & Content", Component: BadgesPage },
  { id: "runelite-configs", label: "RuneLite Configs", pageId: "staff.runelite_configs", group: "Components & Content", Component: RuneliteConfigsPage },
  { id: "reference-data", label: "Reference Data", pageId: "staff.reference-data", group: "Components & Content", Component: ReferenceDataPage },
];

type HasPermission = (pageId: string, action: PermAction, roles: string[]) => boolean;

export function hasControlPanelAccess(hasPermission: HasPermission, roles: string[]): boolean {
  return CONFIG_PAGES.some((page) => hasPermission(page.pageId, "read", roles));
}

export interface PanelGroup { name: ConfigGroup; pages: ConfigPage[] }

/** The groups with the pages the viewer may read. A group with no page is left out. */
export function readableGroups(hasPermission: HasPermission, roles: string[]): PanelGroup[] {
  return CONFIG_GROUPS.map((name) => ({ name, pages: CONFIG_PAGES.filter((page) => page.group === name && hasPermission(page.pageId, "read", roles)) })).filter(({ pages }) => pages.length > 0);
}
