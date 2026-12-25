import { flattenEntries, type CategoryTree, type ContentEntry } from "@/lib/contentTree";
import { FolderIcon, Guide } from "./GuideParts";

function Guides({ entries }: { entries: ContentEntry[] }): React.ReactElement {
  if (!entries.length) return <p className="wiki-none">No entries yet.</p>;
  return <p>{entries.map((entry) => <Guide key={entry.id} entry={entry} />)}</p>;
}

/** The folder names hang at the left. The guides run beside them, with a column for the sub-folders. */
export function Navbox({ folders }: { folders: CategoryTree[] }): React.ReactElement {
  return (
    <div className="wiki-navbox">
      {folders.map((folder) => (
        <section key={folder.id}>
          <h3><FolderIcon slug={folder.slug} /><span>{folder.label}</span></h3>
          <div>
            {(folder.entries.length > 0 || !folder.children.length) && <Guides entries={folder.entries} />}
            {folder.children.map((child) => (
              <div key={child.id}><h4>{child.label}</h4><Guides entries={flattenEntries([child]).map(({ entry }) => entry)} /></div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
