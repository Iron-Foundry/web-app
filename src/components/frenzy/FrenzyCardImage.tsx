import { isTypedCard } from "@/lib/frenzyCard";
import type { FrenzySource } from "@/types/frenzyTemplate";

/** The image of a card. A card that names no boss shows its first four items in its place. */
export function FrenzyCardImage({ source }: { source: FrenzySource }): React.ReactElement {
  if (source.icon_url) return <img src={source.icon_url} alt={source.name} className="h-9 w-9 object-contain" />;
  if (isTypedCard(source)) {
    return (
      <div role="img" aria-label={`${source.name}: ${source.items.length} items`} className="grid h-9 w-9 grid-cols-2 place-items-center rounded-md bg-muted p-0.5">
        {source.items.slice(0, 4).map((item) =>
          item.icon_url ? <img key={item.name} src={item.icon_url} alt={item.name} className="h-3.5 w-3.5 object-contain" /> : <span key={item.name} />,
        )}
      </div>
    );
  }
  return <div role="img" aria-label={`${source.name} has no image`} className="h-9 w-9 rounded-md bg-muted" />;
}
