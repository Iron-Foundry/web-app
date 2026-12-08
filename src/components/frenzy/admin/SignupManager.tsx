import { useMemo, useRef, useState } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { useFrenzyDraft, useFrenzySignupList } from "@/hooks/useFrenzyDraft";
import { useDropSignup, useEditSignup } from "@/hooks/useFrenzySignupStaff";
import { lockedCaptainIds } from "@/lib/frenzyDraft";
import type { FrenzySignupOut } from "@/types/frenzy";
import { SignupRsnSwitcher } from "./SignupRsnSwitcher";

const toastError = (err: unknown): void => {
  toast.error(err instanceof Error ? err.message : "The signup could not be changed.");
};

/** Every signup of the event; staff switch its RSN, set its captain wish or drop it. */
export function SignupManager({ eventId }: { eventId: number }): React.ReactElement {
  const { data, isLoading } = useFrenzySignupList(eventId);
  const { data: draft } = useFrenzyDraft(eventId);
  const edit = useEditSignup(eventId);
  const drop = useDropSignup(eventId);
  const [search, setSearch] = useState("");
  const parentRef = useRef<HTMLDivElement>(null);
  const locked = lockedCaptainIds(draft);
  const signups = useMemo(() => {
    const needle = search.trim().toLowerCase();
    const items = data?.items ?? [];
    return needle ? items.filter((s) => `${s.rsn} ${s.discord_username ?? ""}`.toLowerCase().includes(needle)) : items;
  }, [data, search]);
  const virtualizer = useVirtualizer({
    count: signups.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 36,
    overscan: 10,
  });

  function remove(signup: FrenzySignupOut): void {
    if (!confirm(`Drop ${signup.rsn} from the event? They leave their team too.`)) return;
    drop.mutate(signup.id, { onError: toastError });
  }

  return (
    <section className="space-y-3 rounded-lg border border-border p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-rs-bold text-lg">
          Signups <span className="text-sm text-muted-foreground">{data?.total ?? 0}</span>
        </h3>
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search signups..." aria-label="Search signups" className="max-w-56" />
      </div>
      {isLoading && <p className="text-sm text-muted-foreground">Loading signups...</p>}
      <div ref={parentRef} className="max-h-96 overflow-y-auto rounded-md border border-border">
        <div style={{ height: virtualizer.getTotalSize(), position: "relative" }}>
          {virtualizer.getVirtualItems().map((item) => {
            const s = signups[item.index]!;
            return (
              <div
                key={s.id}
                data-index={item.index}
                ref={virtualizer.measureElement}
                className="flex items-center gap-3 border-b border-border px-3 py-1.5 text-sm"
                style={{ position: "absolute", top: 0, left: 0, width: "100%", transform: `translateY(${item.start}px)` }}
              >
                <span className="min-w-0 flex-1 truncate">
                  <SignupRsnSwitcher eventId={eventId} signup={s} />
                  <span className="ml-2 text-xs text-muted-foreground">{s.discord_username ?? s.discord_user_id}</span>
                </span>
                <label className="flex cursor-pointer items-center gap-1.5 text-xs text-muted-foreground">
                  <Checkbox
                    checked={s.wants_captain}
                    disabled={edit.isPending}
                    onCheckedChange={(v) => edit.mutate({ signupId: s.id, patch: { wants_captain: v === true } }, { onError: toastError })}
                  />
                  Willing to captain
                </label>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7"
                  aria-label={`Drop ${s.rsn}`}
                  title={locked.has(s.id) ? "A captain stays with their team." : `Drop ${s.rsn}`}
                  disabled={locked.has(s.id) || drop.isPending}
                  onClick={() => remove(s)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
