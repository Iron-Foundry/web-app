import { useNavigate } from "@tanstack/react-router";
import { CommandDialog, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { flattenEntries, shortAge, topFolderOf, type CategoryTree } from "@/lib/contentTree";
import { FolderIcon } from "./GuideParts";

interface ContentSearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: CategoryTree[];
  routeBase: string;
  pageName: string;
}

/** The search with one line per guide: the icon of its folder, the title, the folder and the age. */
export function ContentSearchDialog({ open, onOpenChange, categories, routeBase, pageName }: ContentSearchDialogProps): React.ReactElement {
  const navigate = useNavigate();
  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title={`Search ${pageName}`} description="Search all entries by title or category." className="wiki-search top-[12vh] translate-y-0">
      <CommandInput placeholder={`Search ${pageName.toLowerCase()}...`} />
      <CommandList>
        <CommandEmpty>No entries found.</CommandEmpty>
        {flattenEntries(categories).map(({ entry, trail }) => (
          <CommandItem
            key={entry.id}
            value={`${trail.join(" ")} ${entry.title}`}
            onSelect={() => {
              onOpenChange(false);
              void navigate({ to: `${routeBase}/$slug`, params: { slug: entry.slug } });
            }}
          >
            <FolderIcon slug={topFolderOf(categories, (folder) => folder.entries.includes(entry))?.slug ?? ""} />
            <b>{entry.title}</b>
            <span>{trail.join(" / ")}</span>
            <time>{shortAge(entry.updated_at)}</time>
          </CommandItem>
        ))}
      </CommandList>
    </CommandDialog>
  );
}
