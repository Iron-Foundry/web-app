import type { DiscordChannelsResponse, DiscordRole } from "@/api/discord";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";

export function RoleSelect({
  value,
  roles,
  onChange,
  placeholder,
}: {
  value: string;
  roles: DiscordRole[];
  onChange: (id: string) => void;
  placeholder: string;
}) {
  return (
    <Select value={value || "__none__"} onValueChange={(v) => onChange(v === "__none__" ? "" : v)}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="__none__">
          <span className="text-muted-foreground">None</span>
        </SelectItem>
        {roles.map((r) => (
          <SelectItem key={r.id} value={r.id}>
            <span className="flex items-center gap-2">
              {r.color !== 0 && (
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: `#${r.color.toString(16).padStart(6, "0")}` }}
                />
              )}
              {r.name}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function ChannelSelect({
  value,
  channels,
  filterTypes,
  onChange,
  placeholder,
}: {
  value: string;
  channels: DiscordChannelsResponse;
  filterTypes?: number[];
  onChange: (id: string) => void;
  placeholder: string;
}) {
  const channelIcon = (type: number) => {
    if (type === 2 || type === 13) return "🔊";
    if (type === 15) return "💬";
    if (type === 5) return "📢";
    return "#";
  };

  const filter = (ch: { type: number }) =>
    !filterTypes || filterTypes.includes(ch.type);

  return (
    <Select value={value || "__none__"} onValueChange={(v) => onChange(v === "__none__" ? "" : v)}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="__none__">
          <span className="text-muted-foreground">None</span>
        </SelectItem>
        {channels.uncategorized.filter(filter).map((ch) => (
          <SelectItem key={ch.id} value={ch.id}>
            <span className="font-mono text-muted-foreground mr-1">{channelIcon(ch.type)}</span>
            {ch.name}
          </SelectItem>
        ))}
        {channels.categories.map((cat) => {
          const filtered = cat.channels.filter(filter);
          if (filtered.length === 0) return null;
          return (
            <SelectGroup key={cat.id}>
              <SelectLabel>{cat.name}</SelectLabel>
              {filtered.map((ch) => (
                <SelectItem key={ch.id} value={ch.id}>
                  <span className="font-mono text-muted-foreground mr-1">{channelIcon(ch.type)}</span>
                  {ch.name}
                </SelectItem>
              ))}
            </SelectGroup>
          );
        })}
      </SelectContent>
    </Select>
  );
}
