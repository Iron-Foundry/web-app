import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { ImageLightbox } from "@/components/ui/image-lightbox";

describe("ImageLightbox", () => {
  afterEach(cleanup);

  test.each([
    ["the backdrop", 1, false],
    ["the image", 0, true],
  ])("a press on %s closes it %i times", (_label, closes, onImage) => {
    let closed = 0;
    const { getByAltText } = render(<ImageLightbox src="/proof.webp" alt="Proof" onClose={() => { closed += 1; }} />);
    const image = getByAltText("Proof");
    fireEvent.click(onImage ? image : image.parentElement!);
    expect(closed).toBe(closes);
  });
});
