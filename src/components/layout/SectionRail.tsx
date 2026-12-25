import { Link } from "@tanstack/react-router";
import type { RowSection } from "@/lib/navigation";

/** The pages of a section at the left from the medium width. On a phone the page row under the top bar holds them. */
export function SectionRail({ section, title }: { section: RowSection; title: string }): React.ReactElement {
  return (
    <nav className="mb-rail" aria-label={`${section.label} pages`}>
      <p className="font-rs-bold">{title}</p>
      {section.links.map((link) => <Link key={link.to} to={link.to} activeOptions={{ exact: "exact" in link && !!link.exact }}>{link.label}</Link>)}
    </nav>
  );
}
