import { useState } from "react";
import { ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CardImagePicker } from "./CardImagePicker";

const SPRITE_ONLY = ["sprite" as const];

interface Props {
  /** The rail entry the icon belongs to, a tier or a board section. */
  label: string;
  value: string | undefined;
  onChange: (url: string | undefined) => void;
}

/** The OSRSClans sprite that a board's section rail shows beside one entry. */
export function RailIconField({ label, value, onChange }: Props): React.ReactElement {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => setOpen(true)} title={`Rail icon for ${label}`}>
        {value ? <img src={value} alt={`${label} rail icon`} className="h-4 w-4 object-contain" /> : <ImagePlus className="h-3 w-3" />}
      </Button>
      <CardImagePicker
        open={open}
        onOpenChange={setOpen}
        cardName={label}
        items={[]}
        onPick={(url) => onChange(url || undefined)}
        title={`Rail icon: ${label}`}
        kinds={SPRITE_ONLY}
        clearLabel="No icon"
      />
    </>
  );
}
