import { useState } from "react";
import type { PanelSection } from "@/api/config";
import { Button } from "@/components/ui/button";
import { addMessage, messageEdits, type Part } from "./messages";
import { PostedMessage } from "./PostedMessage";
import { Refresh, SectionActs, SectionFields, SectionKinds } from "./SectionFields";
import { SECTION_LABELS } from "./sections";

/** What a closed section holds, in a few words. */
function summaryOf(section: PanelSection): string {
  switch (section.type) {
    case "header_image": return section.image_url || "No image";
    case "free_text": return section.content || "No text";
    case "channel_toc": return `${section.channels.length} channels`;
    case "website_links": return section.links.map((one) => one.label).join(", ") || "No links";
    case "server_stats": case "competitions": return "Auto";
    default: return `${section.count} entries`;
  }
}

type Place = { message: number; at: number };

/** The section kinds at the left, one column for each message. The preview shows all messages as the bot posts them, and a press on a section opens its fields. */
export function Columns({ settings }: Part): React.ReactElement {
  const { panel: { messages }, channels } = settings.draft;
  const [target, setTarget] = useState(0);
  const [open, setOpen] = useState<Place | null>(null);
  const [isPreview, setPreview] = useState(false);
  const picked = Math.min(target, messages.length - 1);

  function edit(place: Place): void {
    setPreview(false);
    setTarget(place.message);
    setOpen(place);
  }

  const mode = <div className="cp-words cp-mode"><button type="button" aria-pressed={!isPreview} onClick={() => setPreview(false)}>Edit</button><button type="button" aria-pressed={isPreview} onClick={() => setPreview(true)}>Discord preview</button></div>;
  if (isPreview) return (
    <>{mode}<p>Player names and clan numbers are sample data.</p><div className="cp-channel">{messages.length === 0 && <p>No messages configured.</p>}{messages.map((message, i) => <PostedMessage key={i} message={message} channels={channels} pick={(at) => edit({ message: i, at })} />)}</div></>
  );

  return (
    <>
      {mode}
      <Refresh settings={settings} />
      <div className="cp-columns">
        <section className="cp-stack"><h2 className="font-rs-bold">{messages.length ? `Add to Message ${picked + 1}` : "Sections"}</h2><SectionKinds isDisabled={!messages.length} pick={(type) => messageEdits(settings, picked).addSection(type)} /></section>
        <div className="cp-lanes">
          {messages.map(({ sections }, i) => {
            const all = messageEdits(settings, i);
            const edits = { ...all, move: (at: number, by: -1 | 1) => { all.move(at, by); setOpen(null); }, removeSection: (at: number) => { all.removeSection(at); setOpen(null); } };
            return (
              <section key={i} data-picked={i === picked || undefined}>
                <h2 className="font-rs-bold"><button type="button" aria-pressed={i === picked} onClick={() => setTarget(i)}>Message {i + 1}</button><button type="button" className="cp-all" onClick={() => { all.remove(); setOpen(null); }}>Remove</button></h2>
                {sections.length === 0 && <p>No sections yet.</p>}
                <ol>{sections.map((section, at) => {
                  const isOpen = open?.message === i && open.at === at;
                  return <li key={`${section.type}-${at}`}><div><button type="button" aria-expanded={isOpen} onClick={() => (isOpen ? setOpen(null) : edit({ message: i, at }))}><b>{SECTION_LABELS[section.type]}</b><span>{summaryOf(section)}</span></button><SectionActs at={at} count={sections.length} edits={edits} name={SECTION_LABELS[section.type]} /></div>{isOpen && <SectionFields section={section} channels={channels} onChange={(next) => edits.edit(at, next)} />}</li>;
                })}</ol>
              </section>
            );
          })}
          <Button variant="outline" onClick={() => { addMessage(settings); setTarget(messages.length); }}>Add Message</Button>
        </div>
      </div>
    </>
  );
}
