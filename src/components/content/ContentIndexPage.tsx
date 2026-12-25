import { Search } from "lucide-react";
import { Air } from "@/components/lava/Air";
import { ContentTableSkeleton } from "@/components/skeletons/ContentTableSkeleton";
import { countEntries, recentlyUpdated } from "@/lib/contentTree";
import { useContentContext } from "./ContentLayout";
import { Flow } from "./flow/Flow";
import { drawPage } from "./flow/pageFlow";
import { Guide, plural } from "./GuideParts";
import { Navbox } from "./Navbox";

function WikiHead({ description }: { description: string }): React.ReactElement {
  const { categories, openSearch, pageName } = useContentContext();
  const total = countEntries(categories);
  return (
    <header className="wiki-head">
      <div>
        <h1 className="font-rs-bold"><span className="lava-hot">{pageName}</span></h1>
        <p>{description} {plural(total, "entry", "entries")} across {plural(categories.length, "category", "categories")}.</p>
      </div>
      {total > 0 && (
        <button type="button" onClick={openSearch}>
          <Search aria-hidden="true" />Search {plural(total, "guide", "guides")}...<kbd>Ctrl K</kbd>
        </button>
      )}
    </header>
  );
}

/** The front page of a content section: the title, the latest changes and the navbox with all guides. */
export function ContentIndexPage({ description }: { description: string }): React.ReactElement {
  const { categories, isLoading } = useContentContext();
  if (isLoading) return <ContentTableSkeleton />;
  const recent = recentlyUpdated(categories, 4);
  return (
    <div className="wiki-page">
      <Air />
      <div className="wiki">
        <Flow draw={drawPage} />
        <WikiHead description={description} />
        {recent.length > 0 && <p className="wiki-latest"><b>Recently updated</b>{recent.map(({ entry }) => <Guide key={entry.id} entry={entry} />)}</p>}
        {categories.length ? <Navbox folders={categories} /> : <p className="wiki-none">No content yet.</p>}
      </div>
    </div>
  );
}
