/** Whether the reader asks for reduced motion. */
export function wantsReducedMotion(): boolean {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}
