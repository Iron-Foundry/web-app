import { useState } from "react";
import { AreaHead } from "@/components/members/AreaHead";
import { AccountsSection } from "./AccountsSection";
import { ApiKeySection } from "./ApiKeySection";
import { AppearanceSection, PrivacySection } from "./PrivacySection";
import { ProfileSection } from "./ProfileSection";

const MAGE = { npc: 1306, idle: 813, tall: 2.05, name: "The Makeover Mage" };
const SECTIONS = [
  { title: "Profile", Part: ProfileSection },
  { title: "Linked Accounts", Part: AccountsSection },
  { title: "API Key", Part: ApiKeySection },
  { title: "Privacy", Part: PrivacySection },
  { title: "Appearance", Part: AppearanceSection },
];

/** The five sections. A wide window lists them at the left and shows one at a time, a narrow one shows all. */
export function Settings(): React.ReactElement {
  const [open, setOpen] = useState(SECTIONS[0]!.title);
  return (
    <div className="ar">
      <AreaHead title="Settings" figure={MAGE} />
      <div className="ar-settings">
        <ul className="ar-lines">{SECTIONS.map(({ title }) => <li key={title} className="fb-line font-rs-bold" data-open={title === open || undefined}><button type="button" className="fb-open" aria-current={title === open || undefined} onClick={() => setOpen(title)}>{title}</button></li>)}</ul>
        <div>{SECTIONS.map(({ title, Part }) => <div key={title} data-open={title === open || undefined}><Part /></div>)}</div>
      </div>
    </div>
  );
}
