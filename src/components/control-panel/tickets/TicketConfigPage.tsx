import { registerPage } from "@/lib/permissions";
import { useCan } from "../Confirm";
import { ListAndOpen, SettingsBar, type Entry } from "../SettingsParts";
import { useSettings } from "../useSettings";
import { Features, labelOf, loadTickets, PanelImage, TICKET_SAVERS, TypeFields, TypeImages, Welcome, type Part } from "./parts";

registerPage({
  id: "staff.ticket-config",
  label: "Ticket Config",
  description: "Configure ticket types - display, behaviour, welcome messages and images.",
});

/** The ticket types, the panel and the features in one list, the open one at the right. */
function List({ settings, canEdit }: Part & { canEdit: boolean }): React.ReactElement {
  const { draft, isChanged } = settings;
  const entries: Entry[] = [
    ...draft.types.map((type): Entry => ({ id: type.type_id, name: `${type.emoji} ${labelOf(type)}`, note: type.enabled ? "In panel" : "Hidden", body: <><TypeFields settings={settings} type={type} /><Welcome settings={settings} type={type} /><TypeImages settings={settings} type={type} /></> })),
    { id: "panel", name: "Panel", note: draft.panel.length ? "Header set" : "No header", body: <PanelImage settings={settings} /> },
    { id: "features", name: "Ticket Features", note: isChanged("features") ? "Unsaved" : draft.features.rank_pull_set_primary ? "1 on" : "Off", body: <><p>Toggles for bot behaviour on Join CC and Rank Up tickets.</p><Features settings={settings} canEdit={canEdit} /></> },
  ];
  return <ListAndOpen entries={entries} all="All ticket types" />;
}

export function TicketConfigPage(): React.ReactElement {
  const { settings, error } = useSettings(loadTickets, TICKET_SAVERS);
  const canEdit = useCan("staff.ticket-config", "edit");
  return (
    <div className="cp-new">
      <div className="cp-head"><div><h1>Ticket Config</h1><p>Configure ticket types - display, behaviour, welcome messages and images.</p></div></div>
      {error && <p className="text-destructive">{error}</p>}
      {!settings && !error && <p>Loading...</p>}
      {settings && <><List settings={settings} canEdit={canEdit} /><SettingsBar settings={settings} /></>}
    </div>
  );
}
