import { useState } from "react";
import { Film } from "lucide-react";
import { formatBytes, formatDate } from "@/components/assets/format";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { assetThumbnailUrl, assetUrl } from "@/lib/assetUrl";
import type { Asset } from "@/types/assets";
import { Confirm, useCan } from "../Confirm";
import { LongList } from "../LongList";

const uploader = (asset: Asset): string => asset.uploaded_by?.rsn ?? asset.uploaded_by?.discord_username ?? "-";

const Thumb = ({ asset }: { asset: Asset }): React.ReactElement => <span className="cp-thumb">{asset.content_type.startsWith("video/") ? <Film aria-label="Video" /> : <img src={assetThumbnailUrl(asset.url, asset.content_type, 256)} alt={asset.original_name} loading="lazy" />}</span>;

/** Copy, download and delete. The uploader can delete their own file. */
function Acts({ asset, remove }: { asset: Asset; remove: (asset: Asset) => void }): React.ReactElement {
  const { user } = useAuth();
  const [isCopied, setCopied] = useState(false);
  const canDeleteAny = useCan("staff.assets", "delete");
  const canDelete = canDeleteAny || asset.uploaded_by?.discord_user_id === Number(user?.discord_user_id);
  return (
    <div className="cp-acts">
      <Button size="sm" variant="outline" onClick={() => void navigator.clipboard.writeText(assetUrl(asset.url)).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })}>{isCopied ? "Copied" : "Copy URL"}</Button>
      <Button size="sm" variant="ghost" asChild><a href={assetUrl(asset.url)} download={asset.original_name}>Download</a></Button>
      {canDelete && <Confirm label="Delete" question="This cannot be undone." onConfirm={() => remove(asset)} />}
    </div>
  );
}

const Heads = (): React.ReactElement => <div className="cp-file is-head"><span>File</span><span /><span>Size</span><span>Uploaded by</span><span>Date</span></div>;

/** The files in one table with all facts and actions in view. */
export const AssetTable = ({ assets, remove }: { assets: Asset[]; remove: (asset: Asset) => void }): React.ReactElement => (
  <LongList size={81} head={<Heads />} lines={assets.map((asset) => ({ key: asset.id, body: <div className="cp-file"><Thumb asset={asset} /><span><b>{asset.original_name}</b><span>{asset.content_type}</span></span><span>{formatBytes(asset.size_bytes)}</span><span>{uploader(asset)}</span><span>{asset.created_at && formatDate(asset.created_at)}</span><Acts asset={asset} remove={remove} /></div> }))} />
);
