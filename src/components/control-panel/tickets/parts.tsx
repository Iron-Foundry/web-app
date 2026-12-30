import { useState } from "react";
import { configApi, type TicketFeaturesConfig } from "@/api/config";
import { ticketConfigApi, type ImageInfo, type TicketTypeConfig } from "@/api/ticketConfig";
import { MarkdownRenderer } from "@/components/content/MarkdownRenderer";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Setting } from "../SettingsParts";
import type { Savers, Settings } from "../useSettings";
import { ImageSlot } from "./ImageSlot";

export interface Tickets { types: TicketTypeConfig[]; features: TicketFeaturesConfig; panel: ImageInfo[] }
export type Part = { settings: Settings<Tickets> };
export type TypePart = Part & { type: TicketTypeConfig };

const TYPE_LABELS: Record<string, string> = { general: "General", rankup: "Rank Up", join_cc: "Join CC", contact_mentor: "Mentor", sensitive: "Sensitive" };
const RANK_IMAGE_TYPES = ["rankup", "join_cc"];
const ORDER = Object.keys(TYPE_LABELS);
export const labelOf = ({ type_id }: TicketTypeConfig): string => TYPE_LABELS[type_id] ?? type_id;

export async function loadTickets(): Promise<Tickets> {
  const [types, panel, features] = await Promise.all([ticketConfigApi.list(), ticketConfigApi.getPanel(), configApi.getTicketFeatures()]);
  return { types: types.toSorted((a, b) => ORDER.indexOf(a.type_id) - ORDER.indexOf(b.type_id)), panel: panel.images, features };
}

export const TICKET_SAVERS: Savers<Tickets> = {
  types: (types, stored) => Promise.all(types.filter((type) => JSON.stringify(type) !== JSON.stringify(stored.find((one) => one.type_id === type.type_id))).map(({ type_id, images: _, ...rest }) => ticketConfigApi.patch(type_id, rest))),
  features: configApi.updateTicketFeatures,
};

export const typeEdit = ({ settings: { draft, change }, type }: TypePart) => (next: Partial<TicketTypeConfig>): void => change({ types: draft.types.map((one) => (one.type_id === type.type_id ? { ...one, ...next } : one)) });

export function Colour({ type, edit }: { type: TicketTypeConfig; edit: (next: Partial<TicketTypeConfig>) => void }): React.ReactElement {
  return <div className="cp-colour"><input type="color" aria-label={`Accent colour of ${labelOf(type)}`} value={type.color_hex} onChange={(event) => edit({ color_hex: event.target.value })} /><Input aria-label={`Hex colour of ${labelOf(type)}`} maxLength={7} value={type.color_hex} onChange={(event) => edit({ color_hex: event.target.value })} /></div>;
}

export const MaxOpen = ({ type, edit }: { type: TicketTypeConfig; edit: (next: Partial<TicketTypeConfig>) => void }): React.ReactElement => <Input type="number" min={0} className="cp-num is-short" aria-label={`Max open of ${labelOf(type)}`} value={type.max_open_per_user} onChange={(event) => edit({ max_open_per_user: parseInt(event.target.value, 10) || 0 })} />;

export function TypeFields(part: TypePart): React.ReactElement {
  const { type } = part;
  const edit = typeEdit(part);
  return (
    <div>
      <Setting label="Name"><Input aria-label="Name" value={type.display_name} onChange={(event) => edit({ display_name: event.target.value })} /></Setting>
      <Setting label="Description"><Textarea aria-label="Description" rows={2} value={type.description} onChange={(event) => edit({ description: event.target.value })} /></Setting>
      <Setting label="Emoji"><Input aria-label="Emoji" className="is-short" maxLength={8} value={type.emoji} onChange={(event) => edit({ emoji: event.target.value })} /></Setting>
      <Setting label="Accent colour"><Colour type={type} edit={edit} /></Setting>
      <Setting label="Max open" hint="per user (0 = unlimited)"><MaxOpen type={type} edit={edit} /></Setting>
      <Setting label="Show in panel"><Checkbox aria-label="Show in panel" checked={type.enabled} onCheckedChange={(is) => edit({ enabled: is === true })} /></Setting>
    </div>
  );
}

/** The welcome message, as its text or as the message shows it. */
export function Welcome(part: TypePart): React.ReactElement {
  const [isShown, setShown] = useState(false);
  const { type } = part;
  return (
    <section>
      <h3 className="cp-welcome"><span className="font-rs-bold">Welcome Message</span><button type="button" className="cp-all" onClick={() => setShown(!isShown)}>{isShown ? "Edit" : "Preview"}</button></h3>
      {isShown ? <div className="cp-shown">{type.welcome_text ? <MarkdownRenderer body={type.welcome_text} /> : <p>No welcome text set.</p>}</div>
        : <Textarea aria-label="Welcome Message" rows={6} value={type.welcome_text} placeholder="Markdown supported. Leave blank for no welcome message." onChange={(event) => typeEdit(part)({ welcome_text: event.target.value })} />}
    </section>
  );
}

const withImage = (images: ImageInfo[], image: ImageInfo): ImageInfo[] => [...images.filter((one) => one.name !== image.name), image];
const imageOf = (images: ImageInfo[], name: string): ImageInfo | null => images.find((one) => one.name === name) ?? null;

export function TypeImages({ settings: { store }, type }: TypePart): React.ReactElement {
  const edit = (next: (images: ImageInfo[]) => ImageInfo[]): void => store("types", (types) => types.map((one) => (one.type_id === type.type_id ? { ...one, images: next(one.images) } : one)));
  const slots = [["header", "Header Image"], ...(RANK_IMAGE_TYPES.includes(type.type_id) ? [["rank_reqs", "Rank Requirements"], ["rank_upgrades", "Rank Upgrades"]] : [])] as [string, string][];
  return <div className="cp-slots">{slots.map(([name, label]) => <ImageSlot key={name} typeId={type.type_id} name={name} label={label} existing={imageOf(type.images, name)} onUploaded={(image) => edit((images) => withImage(images, image))} onDeleted={(gone) => edit((images) => images.filter((one) => one.name !== gone))} />)}</div>;
}

export const PanelImage = ({ settings: { draft, store } }: Part): React.ReactElement => <div className="cp-slots"><ImageSlot typeId="panel" name="header" label="Header Image" existing={imageOf(draft.panel, "header")} onUploaded={(image) => store("panel", (images) => withImage(images, image))} onDeleted={(gone) => store("panel", (images) => images.filter((one) => one.name !== gone))} /></div>;

export function Features({ settings: { draft, change }, canEdit }: Part & { canEdit: boolean }): React.ReactElement {
  return (
    <label className="cp-feature"><Checkbox checked={draft.features.rank_pull_set_primary} disabled={!canEdit} onCheckedChange={(is) => change({ features: { ...draft.features, rank_pull_set_primary: is === true } })} />
      <span><b>Set primary account on rank pull</b>When a staff member uses the Pull Rank Score button and enters an RSN, automatically set that RSN as the ticket creator's primary account - only if they have no primary account set yet and the RSN is not already held by another user. Creates the user and account link if needed.</span></label>
  );
}
