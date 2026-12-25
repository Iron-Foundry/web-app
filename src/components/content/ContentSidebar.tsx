import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { LayoutGrid, Plus, Search } from "lucide-react";
import { flattenCategories, type CategoryTree } from "@/lib/contentTree";
import { CategoryDialog } from "./dialogs/CategoryDialog";
import { NewEntryDialog } from "./dialogs/NewEntryDialog";
import { Flow } from "./flow/Flow";
import { drawSidebar } from "./flow/sideFlow";
import { FolderIcon, useOpenSlug } from "./GuideParts";
import { FolderMenu, GuideRows, NewGuideButton, type SidebarTools } from "./SidebarRows";

export interface ContentSidebarProps {
  categories: CategoryTree[];
  pageType: string;
  pageName: string;
  routeBase: string;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  onOpenSearch: () => void;
  onRefresh: () => void;
  onNavigate?: () => void;
}

type FolderDialog = { editing: CategoryTree | null; parentId: string | null };

/** The sidebar with its search, overview, dialogs and row menus. All folders and guides stand in one open tree. */
export function ContentSidebar(props: ContentSidebarProps): React.ReactElement {
  const { categories, pageType, pageName, routeBase, canCreate, onOpenSearch, onNavigate, onRefresh } = props;
  const [folderDialog, setFolderDialog] = useState<FolderDialog | null>(null);
  const [newGuideIn, setNewGuideIn] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const rows = useMemo(() => flattenCategories(categories), [categories]);
  const openSlug = useOpenSlug();
  const draw = useMemo(() => drawSidebar(openSlug), [openSlug]);

  async function runAndRefresh(action: () => Promise<void>): Promise<void> {
    if (isBusy) return;
    setIsBusy(true);
    try {
      await action();
      onRefresh();
    } finally {
      setIsBusy(false);
    }
  }

  const tools: SidebarTools = {
    ...props,
    run: (action) => void runAndRefresh(action),
    renameFolder: (editing) => setFolderDialog({ editing, parentId: null }),
    createFolder: (parentId) => setFolderDialog({ editing: null, parentId }),
    createGuide: setNewGuideIn,
  };

  return (
    <div className="side">
      <header>
        <Link to={routeBase} onClick={onNavigate} title={`${pageName} overview`} className="side-name"><LayoutGrid aria-hidden="true" />{pageName}</Link>
        {canCreate && <button type="button" onClick={() => setFolderDialog({ editing: null, parentId: null })} title="New category" aria-label="New category" className="side-new"><Plus aria-hidden="true" /></button>}
        <button type="button" onClick={onOpenSearch} className="side-search"><Search aria-hidden="true" />Search<kbd>Ctrl K</kbd></button>
      </header>
      <div className="side-scroll">
        <div className="side-vine">
          <Flow draw={draw} />
          {rows.length === 0 && <p className="wiki-none">No categories.</p>}
          {rows.map((row) => (
            <section key={row.cat.id} className="side-branch" data-depth={row.depth} style={{ "--depth": row.depth } as React.CSSProperties}>
              <FolderMenu row={row} tools={tools}><FolderIcon slug={row.cat.slug} /><b>{row.cat.label}</b><NewGuideButton folder={row.cat} tools={tools} /></FolderMenu>
              <GuideRows folder={row.cat} tools={tools} />
            </section>
          ))}
        </div>
      </div>
      <CategoryDialog
        open={folderDialog !== null}
        onClose={() => setFolderDialog(null)}
        pageType={pageType}
        allCategories={categories}
        editing={folderDialog?.editing ?? null}
        defaultParentId={folderDialog?.parentId ?? null}
        onSuccess={onRefresh}
      />
      {newGuideIn && <NewEntryDialog open onClose={() => setNewGuideIn(null)} pageType={pageType} categoryId={newGuideIn} routeBase={routeBase} onSuccess={onRefresh} />}
    </div>
  );
}
