"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Tabs as TabsPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Tabs — follows the Figma "Tabs" spec (node 299:4529). Tabs organize sibling,
 * related content into separate views within a single context — only one
 * panel is active at a time, unlike Collapse/Accordion which can keep several
 * open.
 *
 * `variant` (set on `TabsList`, propagated to every `TabsTrigger` via
 * context so consumers don't repeat it per-trigger) controls the shell:
 *
 *  - underline (Figma "02. Ghost Line"): a quiet text-only row divided by a
 *    hairline rule; the active trigger lifts to `text-primary` and grows a
 *    glowing gradient bar along its bottom edge.
 *  - capsule (Figma "01. Floating Capsule"): a frosted, fully-rounded track;
 *    the active trigger becomes a solid brand-gradient pill matching the
 *    primary Button treatment (`--btn-gradient-primary` / `--btn-glow-primary`).
 *  - enclosed: a boxed, segmented-control look (not in the Figma spec above,
 *    included for parity with common tab shells) — the active trigger lifts
 *    to a card-colored tile.
 *
 * Icons and count badges are composed as ordinary children (`<Icon/>` /
 * `<Badge/>` before or after the label) rather than dedicated props — this
 * mirrors how `Button` and `AccordionTrigger` accept arbitrary children, and
 * `[&_svg]` rules keep any icon consistently sized. A `disabled` trigger
 * follows Radix's own `disabled` prop.
 * ------------------------------------------------------------------------- */

function Tabs({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return <TabsPrimitive.Root data-slot="tabs" className={cn("flex w-full flex-col gap-4", className)} {...props} />;
}

type TabsVariant = "underline" | "capsule" | "enclosed";
type TabsSize = "sm" | "md" | "lg";

const TabsVariantContext = React.createContext<TabsVariant>("underline");
const TabsSizeContext = React.createContext<TabsSize>("md");

const tabsListVariants = cva("relative inline-flex w-fit items-center", {
  variants: {
    variant: {
      underline: "w-full gap-1 border-b border-border",
      capsule:
        "gap-0 rounded-full border border-white/60 bg-primary/[0.06] p-[5px] shadow-[0_1px_2px_0_rgba(0,0,0,0.1)] backdrop-blur-md",
      enclosed: "gap-1 rounded-lg border border-border bg-muted/50 p-1",
    },
  },
  defaultVariants: { variant: "underline" },
});

export interface TabsListProps
  extends React.ComponentProps<typeof TabsPrimitive.List>,
    VariantProps<typeof tabsListVariants> {
  size?: TabsSize;
}

function TabsList({ className, variant = "underline", size = "md", ...props }: TabsListProps) {
  return (
    <TabsVariantContext.Provider value={variant ?? "underline"}>
      <TabsSizeContext.Provider value={size}>
        <TabsPrimitive.List
          data-slot="tabs-list"
          data-variant={variant}
          data-size={size}
          className={cn(tabsListVariants({ variant }), className)}
          {...props}
        />
      </TabsSizeContext.Provider>
    </TabsVariantContext.Provider>
  );
}

const tabsTriggerVariants = cva(
  "group inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap font-sans font-normal text-muted-foreground outline-none transition-[color,background-color,border-color,box-shadow,transform] duration-200 ease-out disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 focus-visible:ring-[3px] focus-visible:ring-ring/50",
  {
    variants: {
      variant: {
        underline:
          "relative rounded-t-xs hover:text-foreground data-[state=active]:font-medium data-[state=active]:text-primary",
        capsule:
          "rounded-full hover:text-foreground data-[state=active]:border data-[state=active]:border-primary/30 data-[state=active]:bg-primary data-[state=active]:bg-[image:var(--btn-gradient-primary)] data-[state=active]:font-bold data-[state=active]:text-primary-foreground data-[state=active]:shadow-[var(--btn-glow-primary)]",
        enclosed:
          "rounded-md hover:text-foreground data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-e1",
      },
      size: {
        sm: "text-xs",
        md: "text-sm",
        lg: "text-base",
      },
    },
    compoundVariants: [
      { variant: "underline", size: "sm", className: "px-5 py-3" },
      { variant: "underline", size: "md", className: "px-6 py-3.5" },
      { variant: "underline", size: "lg", className: "px-8 py-4" },
      { variant: "capsule", size: "sm", className: "px-5 py-2" },
      { variant: "capsule", size: "md", className: "px-6 py-2.5" },
      { variant: "capsule", size: "lg", className: "px-8 py-2.5" },
      { variant: "enclosed", size: "sm", className: "px-3 py-1.5" },
      { variant: "enclosed", size: "md", className: "px-4 py-2" },
      { variant: "enclosed", size: "lg", className: "px-5 py-2.5" },
    ],
    defaultVariants: { variant: "underline", size: "md" },
  },
);

export interface TabsTriggerProps
  extends React.ComponentProps<typeof TabsPrimitive.Trigger>,
    VariantProps<typeof tabsTriggerVariants> {}

function TabsTrigger({ className, variant, size, children, ...props }: TabsTriggerProps) {
  const contextVariant = React.useContext(TabsVariantContext);
  const contextSize = React.useContext(TabsSizeContext);
  const resolvedVariant = variant ?? contextVariant;
  const resolvedSize = size ?? contextSize;

  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      data-variant={resolvedVariant}
      className={cn(tabsTriggerVariants({ variant: resolvedVariant, size: resolvedSize }), className)}
      {...props}
    >
      {children}
      {resolvedVariant === "underline" ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1 origin-center scale-x-0 rounded-t-full bg-gradient-to-r from-primary via-primary/90 to-(--brand-btn-to) opacity-0 shadow-[0_0_10px_0_color-mix(in_srgb,var(--brand-active)_60%,transparent)] transition-[transform,opacity] duration-300 ease-out group-data-[state=active]:scale-x-100 group-data-[state=active]:opacity-100"
        />
      ) : null}
    </TabsPrimitive.Trigger>
  );
}

function TabsContent({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn(
        "font-sans text-sm text-muted-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
        className,
      )}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants, tabsTriggerVariants };
