import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { ChevronDown, Lock } from "lucide-react";
import { Accordion as AccordionPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Accordion / Collapse — follows the Figma "Collapse / Accordion" spec
 * (node 308:4992). Both patterns share the same visual primitive: a stack of
 * rounded, individually-bordered panels whose header lifts to a tinted
 * gradient + brand-colored label when open, with a chevron that rotates 180°
 * on expand. The *behavioral* difference lives entirely in the props passed
 * to the underlying Radix root:
 *
 *  - Collapse:   <Accordion type="multiple">   — panels are independent;
 *                any number can be open at once.
 *  - Accordion:  <Accordion type="single" collapsible> — panels are
 *                mutually exclusive; opening one closes the rest.
 *
 * `variant` on `AccordionItem` controls the physical shell of each panel:
 *  - separated (default): each item is its own rounded-xl card with a gap
 *    between siblings — the look used throughout the Figma spec.
 *  - bordered: items share one outer rounded shell, divided by hairlines —
 *    a quieter, more compact composition for dense lists.
 *  - filled: a soft tinted fill instead of a hairline border.
 *
 * A disabled item (`disabled` on `AccordionItem`) renders a lock glyph in
 * place of the chevron and never opens — the "Legacy Protocol" row in the
 * Figma spec.
 * ------------------------------------------------------------------------- */

function Accordion({ ...props }: React.ComponentProps<typeof AccordionPrimitive.Root>) {
  return <AccordionPrimitive.Root data-slot="accordion" className="flex w-full flex-col gap-2" {...props} />;
}

const accordionItemVariants = cva("overflow-hidden transition-[border-color,box-shadow,background-color] duration-200 ease-out", {
  variants: {
    variant: {
      separated:
        "rounded-xl border border-border bg-card data-[state=open]:border-primary/30 data-[state=open]:shadow-e2",
      bordered:
        "border-b border-border first:rounded-t-xl last:rounded-b-xl last:border-b-0 data-[state=open]:bg-accent/40",
      filled: "rounded-xl bg-muted/50 data-[state=open]:bg-primary/5",
    },
  },
  defaultVariants: { variant: "separated" },
});

export interface AccordionItemProps
  extends React.ComponentProps<typeof AccordionPrimitive.Item>,
    VariantProps<typeof accordionItemVariants> {}

function AccordionItem({ className, variant = "separated", ...props }: AccordionItemProps) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      data-variant={variant}
      className={cn(accordionItemVariants({ variant }), className)}
      {...props}
    />
  );
}

function AccordionTrigger({
  className,
  children,
  disabled,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        disabled={disabled}
        className={cn(
          "flex flex-1 items-center justify-between gap-4 px-6 py-[17px] text-left font-sans text-base font-semibold text-foreground outline-none transition-colors duration-200 ease-out",
          "data-[state=open]:border-b data-[state=open]:border-primary/10 data-[state=open]:bg-gradient-to-r data-[state=open]:from-primary/5 data-[state=open]:to-transparent data-[state=open]:font-bold data-[state=open]:text-primary",
          "focus-visible:ring-[3px] focus-visible:ring-ring/50",
          "disabled:cursor-not-allowed disabled:font-normal disabled:text-muted-foreground disabled:opacity-60",
          "[&[data-state=open]>svg]:rotate-180",
          className,
        )}
        {...props}
      >
        <span className="min-w-0 flex-1 truncate">{children}</span>
        {disabled ? (
          <Lock className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        ) : (
          <ChevronDown
            className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 ease-out"
            aria-hidden="true"
          />
        )}
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

function AccordionContent({ className, children, ...props }: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      data-slot="accordion-content"
      className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down"
      {...props}
    >
      <div
        className={cn(
          "flex flex-col gap-3 bg-primary/5 px-6 py-6 font-sans text-sm leading-relaxed text-muted-foreground backdrop-blur-md",
          className,
        )}
      >
        {children}
      </div>
    </AccordionPrimitive.Content>
  );
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent, accordionItemVariants };
