import { Link, useParams } from "@tanstack/react-router";
import { itemImageUrl } from "@/api/osrsAssets";
import { shortAge, type ContentEntry } from "@/lib/contentTree";
import { useContentContext } from "./ContentLayout";

/** The item that marks a folder, by the slug of the folder. */
const ICONS: Record<string, [id: number, name: string]> = {
  gwd: [11832, "Bandos chestplate"],
  raids: [20997, "Twisted bow"],
  colosseum: [28951, "Dizana's quiver"],
  inferno: [21295, "Infernal cape"],
  skilling: [21028, "Dragon harpoon"],
  minigames: [10551, "Fighter torso"],
  account: [12813, "Ultimate ironman helm"],
  "website-editors": [31375, "Quill"],
};

export const plural = (count: number, one: string, many: string): string => `${count} ${count === 1 ? one : many}`;

export function FolderIcon({ slug }: { slug: string }): React.ReactElement | null {
  const icon = ICONS[slug];
  return icon ? <img src={itemImageUrl(icon[0])} alt={icon[1]} loading="lazy" className="wiki-icon" /> : null;
}

export const useOpenSlug = (): string | undefined => (useParams({ strict: false }) as { slug?: string }).slug;

/** A guide and its age. The guide the reader has open is bold text, as in a wiki. */
export function Guide({ entry }: { entry: ContentEntry }): React.ReactElement {
  const { routeBase } = useContentContext();
  const isOpen = useOpenSlug() === entry.slug;
  return (
    <span className="wiki-guide">
      {isOpen ? <b aria-current="page">{entry.title}</b> : (
        <Link
          // @ts-expect-error -- routeBase is dynamic, TanStack Router cannot validate statically
          to={`${routeBase}/$slug`}
          params={{ slug: entry.slug }}
          className="wiki-link"
        >
          {entry.title}
        </Link>
      )}
      {entry.updated_at && <time dateTime={entry.updated_at} title={entry.updated_at.slice(0, 10)}>{shortAge(entry.updated_at)}</time>}
    </span>
  );
}
