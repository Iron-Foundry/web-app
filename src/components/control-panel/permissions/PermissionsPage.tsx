import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { registerPage } from "@/lib/permissions";
import { SettingsBar } from "../SettingsParts";
import { OneRole } from "./OneRole";
import { grantsOf, groupPages, usePermissionSettings } from "./usePermissionSettings";

registerPage({
  id: "staff.permissions",
  label: "Page Permissions",
  description: "Configure who can read, edit, or delete content on each page.",
});

export function PermissionsPage(): React.ReactElement {
  const { settings, error } = usePermissionSettings();
  const [query, setQuery] = useState("");
  const groups = useMemo(() => groupPages(query), [query]);
  return (
    <div className="cp-new cp-permissions">
      <div className="cp-head"><div><h1>Page Permissions</h1><p>Control which roles can read, create, edit, or delete content on each page.</p></div></div>
      {error && <p className="text-destructive">Failed to load the page permissions.</p>}
      {!settings && !error && <p>Loading...</p>}
      {settings?.draft.roles.length === 0 && <p>No roles loaded.</p>}
      {!!settings?.draft.roles.length && <>
        <div className="cp-search cp-find"><Input aria-label="Search pages" placeholder="Search pages" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
        {groups.length === 0 && <p>No page matches.</p>}
        <OneRole grants={grantsOf(settings)} groups={groups} isSearch={query.trim() !== ""} />
        <SettingsBar settings={settings} />
      </>}
    </div>
  );
}
