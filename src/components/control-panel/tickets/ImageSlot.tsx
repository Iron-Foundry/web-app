import { useRef, useState } from "react";
import { Upload, X } from "lucide-react";
import { ticketConfigApi, type ImageInfo } from "@/api/ticketConfig";
import { Button } from "@/components/ui/button";
import { API_URL } from "@/context/AuthContext";

interface SlotProps {
  typeId: string;
  name: string;
  label: string;
  existing: ImageInfo | null;
  onUploaded: (img: ImageInfo) => void;
  onDeleted: (name: string) => void;
}

export function ImageSlot({ typeId, name, label, existing, onUploaded, onDeleted }: SlotProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [slotError, setSlotError] = useState<string | null>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    setUploading(true);
    setSlotError(null);
    try {
      const img = await ticketConfigApi.uploadImage(typeId, name, file);
      onUploaded(img);
    } catch (err: unknown) {
      setSlotError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    setSlotError(null);
    try {
      await ticketConfigApi.deleteImage(typeId, name);
      onDeleted(name);
    } catch (err: unknown) {
      setSlotError(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="flex items-start gap-4 rounded-md border border-border bg-muted/20 p-3">
      {/* Thumbnail */}
      <div className="h-20 w-28 shrink-0 rounded border border-border bg-muted flex items-center justify-center overflow-hidden">
        {existing ? (
          <img
            src={`${API_URL}/assets/${existing.filename}`}
            alt={existing.filename}
            className="max-h-full max-w-full object-contain"
            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
          />
        ) : (
          <span className="text-xs text-muted-foreground/50">No image</span>
        )}
      </div>

      {/* Info + controls */}
      <div className="flex-1 min-w-0 space-y-2">
        <p className="text-sm font-medium">{label}</p>
        {existing && (
          <p className="text-xs text-muted-foreground truncate">{existing.filename}</p>
        )}
        {slotError && <p className="text-xs text-destructive">{slotError}</p>}
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => inputRef.current?.click()}
            disabled={uploading || deleting}
            className="h-7 text-xs gap-1.5"
          >
            <Upload className="h-3 w-3" />
            {uploading ? "Uploading..." : existing ? "Replace" : "Upload"}
          </Button>
          {existing && (
            <Button
              size="sm"
              variant="ghost"
              onClick={handleDelete}
              disabled={deleting || uploading}
              className="h-7 text-xs gap-1.5 text-destructive hover:text-destructive"
            >
              <X className="h-3 w-3" />
              {deleting ? "Removing..." : "Remove"}
            </Button>
          )}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={handleFile}
      />
    </div>
  );
}
