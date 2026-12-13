import { useState } from "react";
import { ImageLightbox } from "@/components/ui/image-lightbox";
import { assetUrl } from "@/lib/assetUrl";
import { payloadSummary } from "@/lib/frenzySubmission";
import type { FrenzySubmission } from "@/types/frenzySubmission";

/** A submission's proof thumbnails; a press opens the image full size. */
export function FrenzySubmissionProofs({ sub }: { sub: FrenzySubmission }): React.ReactElement {
  const [open, setOpen] = useState<string | null>(null);
  if (sub.proof_urls.length === 0) return <span className="text-xs text-muted-foreground">None</span>;
  const alt = `Proof for ${payloadSummary(sub)}`;
  return (
    <div className="flex flex-wrap gap-1">
      {sub.proof_urls.map((url) => (
        <button key={url} type="button" onClick={() => setOpen(assetUrl(url))} aria-label={`Open ${alt}`}>
          <img src={`${assetUrl(url)}?w=128`} alt={alt} loading="lazy" className="h-10 w-10 rounded border object-cover hover:border-primary transition-colors" />
        </button>
      ))}
      {open && <ImageLightbox src={open} alt={alt} onClose={() => setOpen(null)} />}
    </div>
  );
}
