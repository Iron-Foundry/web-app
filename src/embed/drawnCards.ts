import { createElement, type ReactNode } from "react";
import { RulesCard } from "./cards/RulesCard";
import { StageCard } from "./cards/StageCard";
import type { Card, StageText } from "./cards/card";
import { captionLoop } from "./gif/caption";
import { writeGif } from "./gif/gifFile";
import { readLoop } from "./loops";
import { renderStill, renderTextLayer } from "./render";

/** A drawn card is about 1 MB. */
const MOST_KEPT = 40;
const kept = new Map<string, Promise<Buffer>>();

/** The text of a card, without its loop. */
export const cardNode =({ text }: Card): ReactNode => (text === "rules" ? createElement(RulesCard) : createElement(StageCard, text));

async function drawCard(card: Card): Promise<Buffer> {
  const loop = await readLoop(card.loop);
  return writeGif(captionLoop(loop, await renderTextLayer(cardNode(card), loop.width)));
}

/** The moving image of a card. A card is drawn again only when something it shows changes, and two requests for one card share one drawing. */
export function drawnCard(card: Card): Promise<Buffer> {
  const key = JSON.stringify(card);
  const drawing = kept.get(key) ?? drawCard(card);
  kept.delete(key);
  kept.set(key, drawing);
  drawing.catch(() => kept.delete(key));
  if (kept.size > MOST_KEPT) kept.delete(kept.keys().next().value!);
  return drawing;
}

/** A still image of a card at full sharpness, for a download. */
export async function stillCard(loopName: string, text: StageText): Promise<Buffer> {
  const loop = await readLoop(loopName);
  const first = await writeGif({ ...loop, frames: loop.frames.slice(0, 1) });
  return renderStill(createElement(StageCard, { ...text, art: `data:image/gif;base64,${first.toString("base64")}` }));
}
