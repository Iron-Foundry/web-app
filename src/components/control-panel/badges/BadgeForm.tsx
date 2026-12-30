import { useRef, useState } from "react";
import { apiFetch } from "@/api/client";
import { ColorPicker } from "@/components/badges/colorPicker";
import { GradientBuilder } from "@/components/badges/gradientBuilder";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Setting } from "../SettingsParts";
import { BadgePreview, type BadgeEntry } from "./BadgePreview";

type Fields = Omit<BadgeEntry, "id" | "created_at">;
const NEW: Fields = { name: "", description: "", icon: null, color: "#6366f1", text_color: "#ffffff" };
const messageOf = (reason: unknown): string => (reason instanceof Error ? reason.message : "The request failed.");

function readIcon(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error!);
    if (file.type === "image/svg+xml") reader.readAsText(file);
    else reader.readAsDataURL(file);
  });
}

/** The fields of a badge, with the badge as it shows on a profile. Without a badge it creates one. */
export function BadgeForm({ badge, onSaved, onCancel }: { badge: BadgeEntry | null; onSaved: (badge: BadgeEntry) => void; onCancel?: () => void }): React.ReactElement {
  const [form, setForm] = useState<Fields>(badge ?? NEW);
  const [error, setError] = useState("");
  const [isSaving, setSaving] = useState(false);
  const icon = useRef<HTMLInputElement>(null);
  const change = (next: Partial<Fields>): void => setForm((old) => ({ ...old, ...next }));

  async function save(): Promise<void> {
    if (!form.name.trim()) { setError("Name is required."); return; }
    setSaving(true);
    setError("");
    const { name, description, icon: image, color, text_color } = form;
    try { onSaved(await apiFetch<BadgeEntry>(badge ? `/badges/${badge.id}` : "/badges", { method: badge ? "PUT" : "POST", body: JSON.stringify({ name, description, icon: image, color, text_color }) })); }
    catch (reason) { setError(messageOf(reason)); }
    setSaving(false);
  }

  return (
    <div className="cp-stack">
      <div><BadgePreview badge={form} size="lg" /></div>
      <div>
        <Setting label="Name"><Input aria-label="Name" placeholder="Badge name" value={form.name} onChange={(event) => change({ name: event.target.value })} /></Setting>
        <Setting label="Description"><Textarea aria-label="Description" rows={2} placeholder="What is this badge for?" value={form.description} onChange={(event) => change({ description: event.target.value })} /></Setting>
        <Setting label="Icon" hint="SVG or PNG"><div className="cp-acts"><Button size="sm" variant="outline" onClick={() => icon.current!.click()}>Upload</Button>{form.icon && <Button size="sm" variant="ghost" className="text-destructive" onClick={() => change({ icon: null })}>Remove</Button>}<input ref={icon} type="file" hidden accept=".svg,.png,image/svg+xml,image/png" onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; if (file) readIcon(file).then((image) => change({ icon: image }), (reason) => setError(messageOf(reason))); }} /></div></Setting>
        <Setting label="Background"><GradientBuilder initialValue={form.color} onChange={(color) => change({ color })} /></Setting>
        <Setting label="Text color"><ColorPicker label="Text color" value={form.text_color} onChange={(text_color) => change({ text_color })} /></Setting>
      </div>
      {error && <p className="text-destructive">{error}</p>}
      <div className="cp-acts"><Button disabled={isSaving} onClick={() => void save()}>{isSaving ? "Saving..." : "Save"}</Button>{onCancel && <Button variant="outline" onClick={onCancel}>Cancel</Button>}</div>
    </div>
  );
}
