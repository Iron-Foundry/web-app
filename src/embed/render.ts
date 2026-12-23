import { join } from "path";
import satori from "satori";
import type { ReactNode } from "react";
import type { RenderedImage } from "@resvg/resvg-js";

export const CARD = { width: 1200, height: 630 } as const;

const FONT = join(import.meta.dir, "../assets/fonts/RuneScape-Bold-12.otf");
let font: Promise<ArrayBuffer> | null = null;

async function drawAt(node: ReactNode, width: number): Promise<RenderedImage> {
  font ??= Bun.file(FONT).arrayBuffer();
  const svg = await satori(node, { ...CARD, fonts: [{ name: "RuneScape", data: await font, weight: 700, style: "normal" }] });
  const { Resvg } = await import("@resvg/resvg-js");
  return new Resvg(svg, { fitTo: { mode: "width", value: width } }).render();
}

/** A still card at twice its size, as PNG. */
export async function renderStill(node: ReactNode): Promise<Buffer> {
  return Buffer.from((await drawAt(node, CARD.width * 2)).asPng());
}

/** The text of a card on nothing, as RGBA pixels. resvg gives colours multiplied by their cover, so this divides them again. */
export async function renderTextLayer(node: ReactNode, width: number): Promise<Uint8Array> {
  const pixels = Uint8Array.from((await drawAt(node, width)).pixels);
  for (let at = 0; at < pixels.length; at += 4) {
    const cover = pixels[at + 3]!;
    if (cover === 0 || cover === 255) continue;
    for (let channel = at; channel < at + 3; channel += 1) pixels[channel] = Math.min(255, Math.round((pixels[channel]! * 255) / cover));
  }
  return pixels;
}
