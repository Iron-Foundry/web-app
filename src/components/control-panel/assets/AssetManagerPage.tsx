import { useCallback, useEffect, useRef, useState } from "react";
import { assetsApi } from "@/api/assets";
import { OsrsItemIconTab } from "@/components/assets/OsrsItemIconTab";
import { OsrsSpriteTab } from "@/components/assets/OsrsSpriteTab";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { registerPage } from "@/lib/permissions";
import type { Asset } from "@/types/assets";
import { useCan } from "../Confirm";
import { AssetTable } from "./AssetTable";

registerPage({
  id: "staff.assets",
  label: "Asset Library",
  description: "Upload and manage shared assets (images, videos) used across the site.",
});

const ACCEPTED = "image/jpeg,image/png,image/gif,image/webp,image/svg+xml,image/avif,video/mp4,video/webm,video/ogg";
const KINDS = [["", "All"], ["image/", "Images"], ["video/", "Videos"]] as const;

function Uploaded(): React.ReactElement {
  const canUpload = useCan("staff.assets", "create");
  const input = useRef<HTMLInputElement>(null);
  const [assets, setAssets] = useState<Asset[] | null>(null);
  const [search, setSearch] = useState("");
  const [kind, setKind] = useState("");
  const [error, setError] = useState("");
  const [isUploading, setUploading] = useState(false);
  const load = useCallback(() => assetsApi.list().then(setAssets, () => setError("The assets did not load.")), []);
  useEffect(() => void load(), [load]);

  async function upload(file: File): Promise<void> {
    setUploading(true);
    setError("");
    await assetsApi.upload(file).then(load, (reason: Error) => setError(reason.message));
    setUploading(false);
  }
  const remove = (asset: Asset): void => { assetsApi.delete(asset.id).then(() => setAssets((all) => all!.filter((one) => one.id !== asset.id)), (reason: Error) => setError(reason.message)); };
  const shown = assets?.filter((one) => one.original_name.toLowerCase().includes(search.trim().toLowerCase()) && one.content_type.startsWith(kind));
  return (
    <div className="cp-stack">
      <div className="cp-search">
        <Input aria-label="Search assets" placeholder="Search assets..." value={search} onChange={(event) => setSearch(event.target.value)} />
        <div className="cp-words">{KINDS.map(([value, label]) => <button key={label} type="button" aria-pressed={kind === value} onClick={() => setKind(value)}>{label}</button>)}</div>
        {canUpload && <><Button disabled={isUploading} onClick={() => input.current!.click()}>{isUploading ? "Uploading..." : "Upload"}</Button><input ref={input} type="file" accept={ACCEPTED} hidden onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; if (file) void upload(file); }} /></>}
      </div>
      {error && <p className="text-destructive">{error}</p>}
      {!assets && !error && <p>Loading...</p>}
      {shown && <p>{shown.length} of {assets!.length} shown</p>}
      {shown?.length === 0 && <p>{assets!.length ? "No results." : "No assets uploaded yet."}</p>}
      {!!shown?.length && <AssetTable assets={shown} remove={remove} />}
    </div>
  );
}

const SOURCES = [["Uploaded Assets", Uploaded], ["OSRS Sprites", OsrsSpriteTab], ["OSRS Item Icons", OsrsItemIconTab]] as const;

export function AssetManagerPage(): React.ReactElement {
  const [source, setSource] = useState(0);
  const Body = SOURCES[source]![1];
  return (
    <div className="cp-new">
      <div className="cp-head"><div><h1>Asset Library</h1></div></div>
      <div className="cp-part-titles">{SOURCES.map(([label], i) => <button key={label} type="button" className="font-rs-bold" aria-current={i === source ? "true" : undefined} onClick={() => setSource(i)}>{label}</button>)}</div>
      <Body />
    </div>
  );
}
