import { registerPage } from "@/lib/permissions";
import { SettingsBar } from "../SettingsParts";
import { useSettings } from "../useSettings";
import { Columns } from "./Columns";
import { INFO_SAVERS, loadInfo } from "./messages";

registerPage({
  id: "staff.panel",
  label: "Info Panel",
  description: "Configure the Cuddly Tower info panel sections, order, and message layout.",
});

export function PanelConfigPage(): React.ReactElement {
  const { settings, error } = useSettings(loadInfo, INFO_SAVERS);
  return (
    <div className="cp-new">
      <div className="cp-head"><div><h1>Info Panel</h1></div></div>
      {error && <p className="text-destructive">{error}</p>}
      {!settings && !error && <p>Loading...</p>}
      {settings && <><Columns settings={settings} /><SettingsBar settings={settings} /></>}
    </div>
  );
}
