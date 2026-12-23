import { useSeen } from "@/hooks/useSeen";
import { cn } from "@/lib/utils";

/** A block of text that slides into its place once, when it comes into view. */
export function Slide({ className, children }: { className?: string; children: React.ReactNode }): React.ReactElement {
  const [ref, seen] = useSeen<HTMLDivElement>();
  return <div ref={ref} className={cn("home-slide", seen && "is-in", className)}>{children}</div>;
}

/** A section title of Home. */
export function SlideTitle({ children }: { children: React.ReactNode }): React.ReactElement {
  const [ref, seen] = useSeen<HTMLHeadingElement>();
  return <h2 ref={ref} className={cn("home-h2 home-slide font-rs-bold", seen && "is-in")}>{children}</h2>;
}
