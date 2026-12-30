import { cn } from "@/lib/utils";

export function StatChip({ label, value, dim }: { label: string; value: string; dim?: boolean }) {
  return (
    <div className={cn("rounded-lg border border-border bg-muted/30 px-4 py-3 space-y-0.5", dim && "opacity-60")}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-lg font-mono font-semibold tabular-nums">{value}</p>
    </div>
  );
}
