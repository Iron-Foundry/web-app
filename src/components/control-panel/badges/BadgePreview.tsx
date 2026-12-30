export interface BadgeEntry {
  id: string;
  name: string;
  description: string;
  icon: string | null;
  color: string;
  text_color: string;
  created_at: string | null;
}

export function BadgePreview({ badge, size = "md" }: { badge: Partial<BadgeEntry>; size?: "sm" | "md" | "lg" }): React.ReactElement {
  const isSvg = badge.icon?.trimStart().startsWith("<");
  const sizeClass = size === "sm" ? "h-7 px-2 gap-1 text-xs" : size === "lg" ? "h-12 px-4 gap-2 text-base" : "h-9 px-3 gap-1.5 text-sm";
  const iconSize = size === "sm" ? "h-3.5 w-3.5" : size === "lg" ? "h-6 w-6" : "h-4 w-4";

  return (
    <span
      className={`inline-flex items-center rounded-full font-medium shrink-0 ${sizeClass}`}
      style={{
        background: badge.color || "#6366f1",
        color: badge.text_color || "#ffffff",
      }}
    >
      {badge.icon && (
        isSvg ? (
          <span
            className={`${iconSize} shrink-0`}
            dangerouslySetInnerHTML={{ __html: badge.icon }}
            style={{ color: badge.text_color || "#ffffff" }}
          />
        ) : (
          <img src={badge.icon} alt={`Icon of ${badge.name || "the badge"}`} className={`${iconSize} shrink-0 object-contain`} />
        )
      )}
      {badge.name || "Badge name"}
    </span>
  );
}
