/** The image of a plan row: an item or a source card, or an empty square for one with none. */
export function FrenzyPlanImage({ src, alt }: { src: string | null | undefined; alt: string }): React.ReactElement {
  if (src) return <img src={src} alt={alt} className="h-6 w-6 object-contain" />;
  return <span role="img" aria-label={`${alt} has no image`} className="h-6 w-6 shrink-0 rounded-md bg-muted" />;
}
