import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Minimal Slot: merges its props (className, event handlers, refs) onto its
 * single child element. Lets primitives like Button render as an <a>/<Link>
 * via `asChild` without adding a dependency.
 */
export const Slot = React.forwardRef<HTMLElement, { children?: React.ReactNode } & Record<string, unknown>>(
  ({ children, ...slotProps }, ref) => {
    if (!React.isValidElement(children)) return null;

    const child = children as React.ReactElement<Record<string, unknown>>;
    const childProps = child.props;

    return React.cloneElement(child, {
      ...slotProps,
      ...childProps,
      className: cn(slotProps.className as string, childProps.className as string),
      ref,
    });
  },
);
Slot.displayName = "Slot";
