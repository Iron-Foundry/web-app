import type { ReactNode } from "react";
import { Air } from "./Air";

/** A page on the dark ground of Home with slow embers behind it. `name` picks its rules in the stylesheet, as `is-<name>`. */
export const LavaPage = ({ name, children }: { name: string; children: ReactNode }): React.ReactElement => <div className={`lava-page home-page info is-${name}`}><Air />{children}</div>;
