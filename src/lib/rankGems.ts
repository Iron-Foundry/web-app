import sapphire from "@/assets/renders/Sapphire256.apng";
import emerald from "@/assets/renders/Emerald256.apng";
import ruby from "@/assets/renders/Ruby256.apng";
import diamond from "@/assets/renders/Diamond256.apng";
import dragonstone from "@/assets/renders/Dragonstone256.apng";
import onyx from "@/assets/renders/Onyx256.apng";
import zenyte from "@/assets/renders/Zenyte256.apng";
import sapphireStill from "@/assets/Sapphire256.png";
import emeraldStill from "@/assets/Emerald256.png";
import rubyStill from "@/assets/Ruby256.png";
import diamondStill from "@/assets/Diamond256.png";
import dragonstoneStill from "@/assets/Dragonstone256.png";
import onyxStill from "@/assets/Onyx256.png";
import zenyteStill from "@/assets/Zenyte256.png";

/** The turning gem of each clan rank that is a gem. One file is over 3 MB, so lists take the icon. */
export const GEM_IMAGE: Record<string, string> = {
  Sapphire: sapphire,
  Emerald: emerald,
  Ruby: ruby,
  Diamond: diamond,
  Dragonstone: dragonstone,
  Onyx: onyx,
  Zenyte: zenyte,
};

/** The still gem of each clan rank that is a gem. */
export const GEM_ICON: Record<string, string> = {
  Sapphire: sapphireStill,
  Emerald: emeraldStill,
  Ruby: rubyStill,
  Diamond: diamondStill,
  Dragonstone: dragonstoneStill,
  Onyx: onyxStill,
  Zenyte: zenyteStill,
};
