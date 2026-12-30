import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { runeliteConfigsApi } from "@/api/runeliteConfigs";
import { getObjectType, isShownConfig, objectSummary, RUNELITE_OBJECT_TYPES } from "@/components/runelite/objectTypes";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { registerPage } from "@/lib/permissions";
import type { RuneLiteConfig } from "@/types/runeliteConfig";
import { Confirm, useCan } from "../Confirm";
import { headingLine, LongList, type Line } from "../LongList";

registerPage({
  id: "staff.runelite_configs",
  label: "Staff - RuneLite Configs",
  description: "Store and edit RuneLite config objects used across the site.",
});

interface ConfigActs { edit: (type: string, config: RuneLiteConfig | null) => void; remove: (config: RuneLiteConfig) => void }

function Preview({ config }: { config: RuneLiteConfig }): React.ReactElement {
  const Body = getObjectType(config.type)!.preview;
  return <div className="cp-config"><Body config={config} /></div>;
}

function Acts({ config, edit, remove }: ConfigActs & { config: RuneLiteConfig }): React.ReactElement {
  const canDelete = useCan("staff.runelite_configs", "delete");
  const [isCopied, setCopied] = useState(false);
  return (
    <div className="cp-acts">
      <Button size="sm" variant="outline" onClick={() => void navigator.clipboard.writeText(getObjectType(config.type)!.embed(config.id)).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })}>{isCopied ? "Copied" : "Copy embed"}</Button>
      <Button size="sm" variant="ghost" onClick={() => edit(config.type, config)}>Edit</Button>
      {canDelete && <Confirm label="Delete" question="Embeds that use it stop rendering." onConfirm={() => remove(config)} />}
    </div>
  );
}

/** The configs under their type at the left, the open one at the right. The preview stays on or off when another config opens. */
function List({ configs, ...acts }: ConfigActs & { configs: RuneLiteConfig[] }): React.ReactElement {
  const [open, setOpen] = useState<string | null>(null);
  const [hasPreview, setPreview] = useState(true);
  const config = configs.find((one) => one.id === open) ?? configs[0];
  const line = (one: RuneLiteConfig): Line => ({ key: one.id, body: <button type="button" aria-current={one === config ? "true" : undefined} onClick={() => setOpen(one.id)}><b>{one.name}</b><span>{objectSummary(one)}</span></button> });
  const lines = RUNELITE_OBJECT_TYPES.flatMap(({ value, label }) => [headingLine(label, <button type="button" className="cp-all" aria-label={`New ${label}`} onClick={() => acts.edit(value, null)}>New</button>), ...configs.filter((one) => one.type === value).map(line)]);
  return (
    <div className="cp-reader" data-detail={open ? "" : undefined}>
      <div className="cp-lines"><LongList size={48} openKey={open} lines={lines} /></div>
      <section>
        <button type="button" className="cp-back" onClick={() => setOpen(null)}><ArrowLeft aria-hidden="true" />All configs</button>
        {config && (
          <div className="cp-stack" key={config.id}>
            <h2 className="font-rs-bold">{config.name}</h2><p>{config.description || "No description"}</p><Acts config={config} {...acts} />
            <label className="cp-feature"><Checkbox checked={hasPreview} onCheckedChange={(is) => setPreview(is === true)} /><b>Preview</b></label>
            {hasPreview && <Preview config={config} />}
          </div>
        )}
      </section>
    </div>
  );
}

export function RuneliteConfigsPage(): React.ReactElement {
  const [configs, setConfigs] = useState<RuneLiteConfig[] | null>(null);
  const [editing, setEditing] = useState<{ type: string; config: RuneLiteConfig | null } | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { runeliteConfigsApi.list().then((all) => setConfigs(all.filter(isShownConfig)), () => setError("Failed to load the config objects.")); }, []);
  const onSaved = (config: RuneLiteConfig): void => { setConfigs((all) => (all!.some((one) => one.id === config.id) ? all!.map((one) => (one.id === config.id ? config : one)) : [...all!, config])); setEditing(null); };
  const remove = (config: RuneLiteConfig): void => { runeliteConfigsApi.remove(config.id).then(() => setConfigs((all) => all!.filter((one) => one.id !== config.id)), (reason: Error) => setError(reason.message)); };
  const Editor = editing && getObjectType(editing.type)!.editor;
  return (
    <div className="cp-new">
      <div className="cp-head"><div><h1>RuneLite Configs</h1><p>Config objects that guides and pages pull from by stable ID.</p></div></div>
      {error && <p className="text-destructive">{error}</p>}
      {!configs && !error && <p>Loading...</p>}
      {configs && <List configs={configs} edit={(type, config) => setEditing({ type, config })} remove={remove} />}
      {Editor && <Editor open initial={editing.config} onClose={() => setEditing(null)} onSaved={onSaved} />}
    </div>
  );
}
