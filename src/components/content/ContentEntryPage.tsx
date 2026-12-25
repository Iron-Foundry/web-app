import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { History, Pencil, Trash2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { usePermissions } from "@/context/PermissionsContext";
import { useContentEntry } from "@/hooks/useContentEntry";
import { flattenEntries, topFolderOf } from "@/lib/contentTree";
import { useContentContext } from "./ContentLayout";
import { EntryEditPanel } from "./EntryEditPanel";
import { EntryFooter } from "./EntryFooter";
import { Flow } from "./flow/Flow";
import { drawPage } from "./flow/pageFlow";
import { MarkdownRenderer } from "./MarkdownRenderer";
import { Navbox } from "./Navbox";
import { extractHeadings, MobileToc, TableOfContents } from "./TableOfContents";
import { VersionHistoryDialog } from "./VersionHistoryDialog";

interface ContentEntryPageProps {
  slug: string;
  routeBase: string;
}

/** One guide with its path, its contents, its editor and foot, and the navbox of the folder that holds it. */
export function ContentEntryPage({ slug, routeBase }: ContentEntryPageProps): React.ReactElement {
  const { categories, pageType, pageId, pageName, refreshTree } = useContentContext();
  const { user } = useAuth();
  const { hasPermission } = usePermissions();
  const roles = user?.effective_roles ?? [];
  const canEdit = hasPermission(pageId, "edit", roles);
  const canDelete = hasPermission(pageId, "delete", roles);
  const e = useContentEntry(slug, pageType, canEdit, routeBase, refreshTree);
  const [historyOpen, setHistoryOpen] = useState(false);
  const { entry, editMode, loading } = e;
  const headings = useMemo(() => (entry?.body ? extractHeadings(entry.body) : []), [entry?.body]);

  if (loading) return <p className="text-sm text-muted-foreground">Loading...</p>;
  if (e.error || !entry) return <p className="text-sm text-destructive">{e.error ?? "Entry not found."}</p>;

  const hasToc = headings.length >= 2;
  const trail = flattenEntries(categories).find((one) => one.entry.slug === slug)?.trail ?? [];
  const top = topFolderOf(categories, (folder) => folder.entries.some((one) => one.slug === slug));

  function startEdit(): void {
    e.setEditTitle(entry!.title);
    e.setEditSlug(entry!.slug);
    e.setSlugEdited(false);
    e.latestBodyRef.current = entry!.body;
    e.setEditMode(true);
  }

  return (
    <article className="wiki wiki-article">
      <Flow draw={drawPage} />
      <nav aria-label="Breadcrumb" className="wiki-crumbs"><Link to={routeBase} className="wiki-link">{pageName}</Link>{trail.map((label) => <span key={label}>{label}</span>)}</nav>
      <header className="wiki-head">
        <h1 className="font-rs-bold"><span className="lava-hot">{entry.title}</span></h1>
        {!editMode && (canEdit || canDelete) && (
          <div className="wiki-actions">
            {canEdit && <button type="button" onClick={() => setHistoryOpen(true)}><History aria-hidden="true" />History</button>}
            {canEdit && <button type="button" onClick={startEdit}><Pencil aria-hidden="true" />Edit</button>}
            {canDelete && <button type="button" onClick={e.handleDelete} className="is-delete"><Trash2 aria-hidden="true" />Delete</button>}
          </div>
        )}
      </header>
      {e.saveError && <p className="text-xs text-destructive">{e.saveError}</p>}
      {editMode ? <EntryEditPanel e={e} body={entry.body} /> : (
        <div className={hasToc ? "wiki-read has-toc" : "wiki-read"}>
          <div className="markdown-body">
            {hasToc && <div className="wiki-phone-toc"><MobileToc headings={headings} /></div>}
            {entry.body ? <MarkdownRenderer body={entry.body} /> : <p className="wiki-none">No content yet.</p>}
          </div>
          {hasToc && <aside className="wiki-toc"><TableOfContents headings={headings} /></aside>}
        </div>
      )}
      {!editMode && <EntryFooter entry={entry} e={e} signedIn={!!user} />}
      {!editMode && top && <Navbox folders={[top]} />}
      {e.entryId && <VersionHistoryDialog open={historyOpen} onOpenChange={setHistoryOpen} pageType={pageType} entryId={e.entryId} onRestored={e.onRestored} />}
    </article>
  );
}
