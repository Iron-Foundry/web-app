import { useEffect, useRef, useState } from "react";
import { SmilePlus } from "lucide-react";
import type { GuildEmoji } from "@/api/discord";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

function emojiCdnUrl(emoji: GuildEmoji) {
  return `https://cdn.discordapp.com/emojis/${emoji.id}.${emoji.animated ? "gif" : "png"}`;
}

function emojiString(emoji: GuildEmoji) {
  return emoji.animated ? `<a:${emoji.name}:${emoji.id}>` : `<:${emoji.name}:${emoji.id}>`;
}

export function EmojiPicker({
  value,
  guildEmojis,
  onChange,
}: {
  value: string | null;
  guildEmojis: GuildEmoji[];
  onChange: (val: string | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const filtered = guildEmojis.filter((e) =>
    search === "" || e.name.toLowerCase().includes(search.toLowerCase())
  );

  function selectEmoji(val: string) {
    onChange(val);
    setOpen(false);
    setSearch("");
  }

  function clearEmoji() {
    onChange(null);
    setOpen(false);
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex items-center gap-1.5 h-8 px-2 rounded-md border text-sm transition-colors",
          "border-input bg-transparent hover:bg-muted",
          open && "border-ring ring-ring/50 ring-[3px]",
        )}
        title="Pick emoji"
      >
        {value ? (
          value.startsWith("<") ? (
            // Custom emoji - show image
            (() => {
              const match = value.match(/<a?:(\w+):(\d+)>/);
              const isAnimated = value.startsWith("<a:");
              return match ? (
                <img
                  src={`https://cdn.discordapp.com/emojis/${match[2]}.${isAnimated ? "gif" : "png"}`}
                  alt={match[1]}
                  className="h-4 w-4 object-contain"
                />
              ) : <span className="text-base leading-none">{value}</span>;
            })()
          ) : (
            <span className="text-base leading-none">{value}</span>
          )
        ) : (
          <SmilePlus className="h-4 w-4 text-muted-foreground" />
        )}
      </button>

      {open && (
        <div className="absolute left-0 top-9 z-50 w-72 rounded-md border border-border bg-popover shadow-md">
          <div className="p-2 border-b border-border space-y-2">
            <div className="flex items-center gap-2">
              <Input
                value={value && !value.startsWith("<") ? value : ""}
                onChange={(e) => { onChange(e.target.value || null); }}
                placeholder="Type or paste emoji…"
                className="h-7 text-sm flex-1"
                autoFocus
              />
              {value && (
                <button
                  type="button"
                  onClick={clearEmoji}
                  className="text-xs text-muted-foreground hover:text-foreground shrink-0"
                >
                  Clear
                </button>
              )}
            </div>
            {guildEmojis.length > 0 && (
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search server emojis…"
                className="h-7 text-sm"
              />
            )}
          </div>

          {guildEmojis.length > 0 && (
            <div className="p-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Server emojis</p>
              {filtered.length === 0 ? (
                <p className="text-xs text-muted-foreground py-1">No matches.</p>
              ) : (
                <div className="grid grid-cols-8 gap-1 max-h-48 overflow-y-auto">
                  {filtered.map((e) => (
                    <button
                      key={e.id}
                      type="button"
                      title={e.name}
                      onClick={() => selectEmoji(emojiString(e))}
                      className={cn(
                        "flex items-center justify-center rounded p-0.5 hover:bg-muted transition-colors",
                        value === emojiString(e) && "bg-muted ring-1 ring-primary",
                      )}
                    >
                      <img src={emojiCdnUrl(e)} alt={e.name} className="h-6 w-6 object-contain" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
