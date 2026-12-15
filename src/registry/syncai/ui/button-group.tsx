import * as React from "react";

import { cn } from "@/lib/utils";

// SyncAI Component Library › Button Group — component set 2674:235.
//
// Joins buttons, a read-out or a menu trigger into one strip: split button,
// stepper, prev/next, zoom. It holds no selection — a choice that stays chosen
// is a Toggle Group or Segmented. Children are ordinary Buttons; the group only
// squares the inner corners, overlaps the shared 1px borders and lifts the
// focused one so its ring isn't covered by its neighbour. Destructive actions
// stay outside.

export interface ButtonGroupProps extends React.ComponentProps<"div"> {
  /** 一定要給，說出這一組在做什麼（例如「Zoom」「Quantity」）。 */
  "aria-label": string;
}

function ButtonGroup({ className, ...props }: ButtonGroupProps) {
  return (
    <div
      role="group"
      data-slot="button-group"
      className={cn(
        "inline-flex items-stretch [&>*]:relative [&>*]:rounded-none [&>*:first-child]:rounded-l-sm [&>*:last-child]:rounded-r-sm [&>*:not(:first-child)]:-ml-px [&>*:focus-visible]:z-10",
        className,
      )}
      {...props}
    />
  );
}

/** A read-out between two buttons (a stepper's count, a zoom level): the
 *  secondary surface's border with no fill, text in the text colour. */
function ButtonGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="button-group-text"
      className={cn(
        "inline-flex min-w-14 items-center justify-center border border-(--border-strong) px-3 text-[14px]/4 font-medium text-(--text-primary) tabular-nums",
        className,
      )}
      {...props}
    />
  );
}

export { ButtonGroup, ButtonGroupText };
