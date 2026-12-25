import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

interface LayoutCtx {
  hasSidebar: boolean;
  setHasSidebar: (v: boolean) => void;
}

const LayoutContext = createContext<LayoutCtx>({
  hasSidebar: false,
  setHasSidebar: () => {},
});

export const useLayout = () => useContext(LayoutContext);

export function LayoutProvider({ children }: { children: ReactNode }) {
  const [hasSidebar, setHasSidebar] = useState(false);
  const value = useMemo<LayoutCtx>(() => ({ hasSidebar, setHasSidebar }), [hasSidebar]);
  return <LayoutContext.Provider value={value}>{children}</LayoutContext.Provider>;
}
