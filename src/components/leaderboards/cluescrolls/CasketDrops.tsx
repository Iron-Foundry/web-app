import { itemImageUrl } from "@/api/osrsAssets";
import type { CasketDrop } from "@/lib/leaderboards/clues";
import { formatGp } from "@/lib/homeFigures";
import { formatNumber } from "@/lib/leaderboards/recordValues";

/** What a casket drops: the image, the name, how rare it is and its price. */
export function CasketDrops({ drops }: { drops: CasketDrop[] }): React.ReactElement | null {
  if (!drops.length) return null;
  return (
    <ul className="clue-drops">
      {drops.map(({ id, name, chance, price }) => (
        <li key={id}>
          <img src={itemImageUrl(id)} alt={name} />
          <span>{name}</span>
          <span className="text-muted-foreground">1/{formatNumber(1 / chance)}{price ? ` · ${formatGp(price)}` : ""}</span>
        </li>
      ))}
    </ul>
  );
}
