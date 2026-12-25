import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { deleteCategory, moveCategory, moveEntry, type CategoryTree, type FlatCategory } from "@/lib/contentTree";
import { CategoryRowMenu, EntryRowMenu } from "./ContentRowMenu";
import type { ContentSidebarProps } from "./ContentSidebar";

/** What a row of the sidebar needs beside its own folder or guide. */
export interface SidebarTools extends ContentSidebarProps {
  run: (action: () => Promise<void>) => void;
  renameFolder: (folder: CategoryTree) => void;
  createFolder: (parentId: string) => void;
  createGuide: (folderId: string) => void;
}

/** The right-click menu of a folder. The menu needs a plain element to sit on. */
export function FolderMenu({ row: { cat, siblings, siblingIndex }, tools, children }: { row: FlatCategory; tools: SidebarTools; children: ReactNode }): React.ReactElement {
  const move = (step: number): void => tools.run(() => moveCategory(siblings, siblingIndex, siblingIndex + step, tools.pageType));
  return (
    <CategoryRowMenu
      canEdit={tools.canEdit}
      canDelete={tools.canDelete}
      canMoveUp={siblingIndex > 0}
      canMoveDown={siblingIndex < siblings.length - 1}
      onRename={() => tools.renameFolder(cat)}
      onNewEntry={() => tools.createGuide(cat.id)}
      onNewSubcategory={() => tools.createFolder(cat.id)}
      onMoveUp={() => move(-1)}
      onMoveDown={() => move(1)}
      onDelete={() => {
        if (confirm(`Delete category "${cat.label}" and all its contents? This cannot be undone.`)) tools.run(() => deleteCategory(tools.pageType, cat.id));
      }}
    >
      <div className="side-folder">{children}</div>
    </CategoryRowMenu>
  );
}

export function GuideRows({ folder, tools }: { folder: CategoryTree; tools: SidebarTools }): React.ReactElement {
  const move = (from: number, step: number): void => tools.run(() => moveEntry(folder.entries, from, from + step, tools.pageType));
  return (
    <>
      {folder.entries.map((entry, i) => (
        <EntryRowMenu
          key={entry.id}
          canEdit={tools.canEdit}
          canMoveUp={i > 0}
          canMoveDown={i < folder.entries.length - 1}
          onMoveUp={() => move(i, -1)}
          onMoveDown={() => move(i, 1)}
          onCopyLink={() => void navigator.clipboard.writeText(`${window.location.origin}${tools.routeBase}/${entry.slug}`)}
        >
          <Link
            // @ts-expect-error -- routeBase is dynamic, TanStack Router cannot validate statically
            to={`${tools.routeBase}/$slug`}
            params={{ slug: entry.slug }}
            onClick={tools.onNavigate}
            className="side-guide"
          >
            {entry.title}
          </Link>
        </EntryRowMenu>
      ))}
    </>
  );
}

export function NewGuideButton({ folder, tools }: { folder: CategoryTree; tools: SidebarTools }): React.ReactElement | null {
  if (!tools.canEdit) return null;
  return <button type="button" onClick={() => tools.createGuide(folder.id)} className="side-new" title={`New entry in ${folder.label}`} aria-label={`New entry in ${folder.label}`}><Plus aria-hidden="true" /></button>;
}
