import { cn } from "cn";

const EDGES = ["top", "right", "bottom", "left"] as const;
const HANDLES = [
  "top-left",
  "top-right",
  "bottom-right",
  "bottom-left",
] as const;

interface SelectionProps {
  /** The small label under the frame. */
  pill?: string;
  className?: string;
}

/** A design tool's selection: an outline, four handles and a pill. It fills its positioned parent. */
export function Selection({ pill, className }: SelectionProps) {
  return (
    <span aria-hidden="true" className={cn("selection", className)}>
      {EDGES.map((edge) => (
        <span className="selection-edge" data-part={edge} key={edge} />
      ))}
      {HANDLES.map((handle) => (
        <span className="selection-handle" data-part={handle} key={handle} />
      ))}
      {pill ? <span className="selection-pill">{pill}</span> : null}
    </span>
  );
}
