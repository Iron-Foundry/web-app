import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/api/client";
import { permissionsApi } from "@/api/permissions";
import { getPageRegistry } from "@/lib/permissions";
import { queryKeys } from "@/lib/queryKeys";
import { DISCORD_ROLE_ORDER } from "@/lib/ranks";
import type { PagePermissionConfig, PermAction, RegisteredPage } from "@/types/permissions";
import { CONFIG_PAGES } from "../pages";
import { useSettings, type Savers, type Settings } from "../useSettings";

export interface Role { id: string; label: string }
export interface Draft { roles: Role[]; pages: Record<string, PagePermissionConfig>; bypass: string[] }
export type PageGroup = [name: string, pages: RegisteredPage[]];

/** The grants and the bypass of all roles. A change waits for the save. */
export interface Grants {
  roles: Role[];
  bypass: string[];
  has: (page: string, action: PermAction, role: string) => boolean;
  flip: (page: string, action: PermAction, role: string) => void;
  flipBypass: (role: string) => void;
}

export const ACTIONS: PermAction[] = ["read", "create", "edit", "delete"];
const placeOf = ({ label }: Role): number => (DISCORD_ROLE_ORDER as readonly string[]).indexOf(label);
const sorted = (ids: string[] | undefined): string[] => [...(ids ?? [])].sort();
const sortedPage = (config: PagePermissionConfig | undefined): PagePermissionConfig => ({ read: sorted(config?.read), create: sorted(config?.create), edit: sorted(config?.edit), delete: sorted(config?.delete) });
const flipped = (ids: string[], id: string): string[] => (ids.includes(id) ? ids.filter((one) => one !== id) : [...ids, id].sort());

async function load(): Promise<Draft> {
  const [config, { mappings }] = await Promise.all([permissionsApi.getPagePermissions(), apiFetch<{ mappings: { discord_role_id: string; label: string }[] }>("/config/rank-mappings")]);
  const roles = new Map(mappings.filter((one) => one.discord_role_id && one.label).map((one) => [one.discord_role_id, { id: one.discord_role_id, label: one.label }]));
  const ids = new Set([...Object.keys(config.pages), ...getPageRegistry().map((page) => page.id)]);
  return { roles: [...roles.values()].sort((a, b) => placeOf(b) - placeOf(a)), pages: Object.fromEntries([...ids].map((id) => [id, sortedPage(config.pages[id])])), bypass: sorted(config.admin_bypass_roles) };
}

/* A viewer who removes their own bypass role loses the right to save the pages, so the pages go first. */
const saversOf = (client: QueryClient): Savers<Draft> => {
  const refresh = (): Promise<void> => client.invalidateQueries({ queryKey: queryKeys.permissions.config() });
  return {
    pages: (pages) => permissionsApi.updatePagePermissions({ pages }).then(refresh),
    bypass: (roles) => permissionsApi.updateAdminBypassRoles(roles).then(refresh),
  };
};

export const usePermissionSettings = (): ReturnType<typeof useSettings<Draft>> => useSettings(load, saversOf(useQueryClient()));

const GROUPS = ["Site", "Members area", "Staff Portal", "Control Panel"];
function groupOf(id: string): string {
  if (CONFIG_PAGES.some((page) => page.pageId === id)) return "Control Panel";
  return id.startsWith("staff.") ? "Staff Portal" : id.startsWith("members.") ? "Members area" : "Site";
}

/** The registered pages under the part of the site they belong to. */
export function groupPages(query: string): PageGroup[] {
  const search = query.trim().toLowerCase();
  const pages = getPageRegistry().filter((page) => `${page.label} ${page.description ?? ""}`.toLowerCase().includes(search));
  return GROUPS.map((name): PageGroup => [name, pages.filter((page) => groupOf(page.id) === name)]).filter(([, found]) => found.length > 0);
}

export function grantsOf({ draft, change }: Settings<Draft>): Grants {
  return {
    roles: draft.roles, bypass: draft.bypass,
    has: (page, action, role) => draft.pages[page]![action].includes(role),
    flip: (page, action, role) => change({ pages: { ...draft.pages, [page]: { ...draft.pages[page]!, [action]: flipped(draft.pages[page]![action], role) } } }),
    flipBypass: (role) => change({ bypass: flipped(draft.bypass, role) }),
  };
}
