const LINE = 40;

/** Gives the scroll boxes of virtual lists a height, because happy-dom has no layout and an empty box draws no line. The result removes it. */
export function giveBoxesHeight(height: number): () => void {
  const plain = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "offsetHeight")!;
  Object.defineProperty(HTMLElement.prototype, "offsetHeight", { configurable: true, get(this: HTMLElement) { return this.classList.contains("vl-box") ? height : LINE; } });
  return () => Object.defineProperty(HTMLElement.prototype, "offsetHeight", plain);
}
