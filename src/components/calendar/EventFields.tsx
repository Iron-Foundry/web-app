import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useVoiceChannels } from "@/hooks/useDiscordEvents";
import { BannerButtons } from "./BannerControls";
import { withStart, type EventDraft } from "./eventDraft";
import { bannerOf, EventArt } from "./parts";

const NAME_MAX = 100;
const TEXT_MAX = 1000;

interface FieldsProps { draft: EventDraft; set: (draft: EventDraft) => void }

function ChannelField({ draft, set }: FieldsProps): React.ReactElement {
  const { data: channels = [], isError } = useVoiceChannels();
  if (isError) return <p>The voice channels could not be loaded. Try again later.</p>;
  return (
    <Select value={draft.channelId} onValueChange={(id) => set({ ...draft, channelId: id, channelName: channels.find((channel) => channel.id === id)?.name ?? "" })}>
      <SelectTrigger className="w-full" aria-label="Voice channel"><SelectValue placeholder="Choose a voice channel" /></SelectTrigger>
      <SelectContent>{channels.map(({ id, name }) => <SelectItem key={id} value={id}>{name}</SelectItem>)}</SelectContent>
    </Select>
  );
}

/** A voice channel of the server, or a place in words. */
function PlaceField({ draft, set }: FieldsProps): React.ReactElement {
  return (
    <div className="ef-place">
      <div role="group" aria-label="Where">
        <button type="button" className="board-choice" aria-pressed={draft.isVoice} onClick={() => set({ ...draft, isVoice: true })}>Voice channel</button>
        <button type="button" className="board-choice" aria-pressed={!draft.isVoice} onClick={() => set({ ...draft, isVoice: false })}>Other place</button>
      </div>
      {draft.isVoice ? <ChannelField draft={draft} set={set} /> : <Input aria-label="Location" placeholder="Grand Exchange, world 330" value={draft.location} maxLength={NAME_MAX} onChange={({ target }) => set({ ...draft, location: target.value })} />}
    </div>
  );
}

function BannerField({ draft, set, canUpload }: FieldsProps & { canUpload: boolean }): React.ReactElement {
  const banner = bannerOf({ banner_url: draft.imageUrl });
  return (
    <>
      <div className={`sheet-cover ${banner ? "is-banner" : ""}`}>{banner ? <img src={banner} alt="Event banner" /> : <EventArt metric={undefined} title="Iron Foundry" />}</div>
      {canUpload && <BannerButtons hasBanner={banner !== null} isBusy={false} change={(image) => set({ ...draft, image, imageUrl: image && URL.createObjectURL(image) })} />}
    </>
  );
}

/** The event with a field in the place of each of its parts. */
export function EventFields({ draft, set, canUpload, isWide }: FieldsProps & { canUpload: boolean; isWide: boolean }): React.ReactElement {
  return (
    <div className={`sheet ${isWide ? "is-spread" : ""}`}>
      <header>
        <BannerField draft={draft} set={set} canUpload={canUpload} />
        <div className="sheet-head">
          <p className="cal-kind is-discord">Discord event</p>
          <Input className="ef-name font-rs-bold" aria-label="Name" placeholder="Name" value={draft.name} maxLength={NAME_MAX} onChange={({ target }) => set({ ...draft, name: target.value })} />
        </div>
      </header>
      <div className="sheet-main">
        <aside>
          <dl className="cal-facts ef-facts">
            <div><dt>Start</dt><dd><Input type="datetime-local" aria-label="Start" value={draft.starts} onChange={({ target }) => set(withStart(draft, target.value))} /></dd></div>
            <div><dt>End</dt><dd><Input type="datetime-local" aria-label="End" value={draft.ends} min={draft.starts} onChange={({ target }) => set({ ...draft, ends: target.value })} /></dd></div>
            <div><dt>Where</dt><dd><PlaceField draft={draft} set={set} /></dd></div>
          </dl>
        </aside>
        <div className="sheet-body">
          <div>
            <Textarea aria-label="Text" rows={9} maxLength={TEXT_MAX} value={draft.text} onChange={({ target }) => set({ ...draft, text: target.value })} />
            <p className="ef-count">{draft.text.length} / {TEXT_MAX}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
