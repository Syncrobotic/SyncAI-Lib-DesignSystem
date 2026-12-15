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
      // The rule runs under the tabs themselves, not the width of
      // whatever holds them.
      underline: "w-fit gap-1 border-b border-(--tab-track-line)",
      capsule:
        "gap-0 rounded-full border border-(--tab-track-border) bg-(--tab-track-bg) p-1 shadow-[0_1px_2px_0_rgba(0,0,0,0.08)] backdrop-blur-md",
      enclosed: "gap-1 rounded-xl border border-border bg-muted/50 p-1",
    },
  },
  defaultVariants: { variant: "underline" },
});

/**
 * Measures the active trigger so one marker can travel between tabs instead of
 * each trigger drawing its own and blinking on. Radix swaps `data-state` on
 * the triggers, so a MutationObserver on that attribute is what says "the
 * selection moved"; the list is held in state rather than a ref so the effect
 * can depend on it, and the measurement lands inside a rAF so nothing sets
 * state straight from the effect body.
 */
function useActiveTab(listEl: HTMLElement | null) {
  const [marker, setMarker] = React.useState<{ left: number; width: number } | null>(null);

  React.useEffect(() => {
    if (!listEl) return;
    let raf = 0;
    const measure = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const active = listEl.querySelector<HTMLElement>('[data-slot="tabs-trigger"][data-state="active"]');
        if (!active) return setMarker(null);
        // Rects, not offsetLeft/offsetWidth: those round to whole pixels, and
        // three flex tabs in a 320 track are 103.7 wide, so the capsule's pill
        // came out 104 and hung 0.3px over the tab beside it — visible in dark,
        // where a hovered neighbour is a pale slab against the gradient.
        const box = active.getBoundingClientRect();
        const track = listEl.getBoundingClientRect();
        // clientLeft because the marker is positioned against the track's
        // padding box while a rect measures its border box, and both tracks
        // are drawn with a 1px border.
        setMarker({ left: box.left - track.left - listEl.clientLeft + listEl.scrollLeft, width: box.width });
      });
    };
    measure();
    const mutations = new MutationObserver(measure);
    mutations.observe(listEl, { attributes: true, subtree: true, attributeFilter: ["data-state"] });
    const resize = new ResizeObserver(measure);
    resize.observe(listEl);
    return () => {
      cancelAnimationFrame(raf);
      mutations.disconnect();
      resize.disconnect();
    };
  }, [listEl]);

  return marker;
}

export interface TabsListProps
  extends React.ComponentProps<typeof TabsPrimitive.List>,
    VariantProps<typeof tabsListVariants> {
  size?: TabsSize;
}

function TabsList({ className, variant = "underline", size = "md", children, ...props }: TabsListProps) {
  const [listEl, setListEl] = React.useState<HTMLElement | null>(null);
  const marker = useActiveTab(listEl);
  const resolved = variant ?? "underline";

  return (
    <TabsVariantContext.Provider value={resolved}>
      <TabsSizeContext.Provider value={size}>
        <TabsPrimitive.List
          ref={setListEl}
          data-slot="tabs-list"
          data-variant={variant}
          data-size={size}
          className={cn(tabsListVariants({ variant }), className)}
          {...props}
        >
          {/* First in the DOM and unpositioned relative to the triggers, so the
              labels paint over it. It only renders once measured, so it starts
              where it belongs and animates only on the moves after that. */}
          {marker && resolved === "underline" ? (
            <span
              data-slot="tabs-marker"
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0 h-1 rounded-t-full bg-[image:var(--tab-active-line)] transition-[transform,width] duration-300 ease-standard motion-reduce:transition-none"
              style={{ width: marker.width, transform: `translateX(${marker.left}px)` }}
            />
          ) : null}
          {marker && resolved === "capsule" ? (
            <span
              data-slot="tabs-marker"
              aria-hidden="true"
              className="pointer-events-none absolute top-[5px] bottom-[5px] left-0 rounded-full border border-(--btn-border-primary) bg-[image:var(--btn-gradient-primary)] shadow-[0_10px_30px_-10px_rgba(45,36,99,0.08),inset_0_1px_1px_1px_rgba(255,255,255,0.08)] transition-[transform,width] duration-300 ease-standard motion-reduce:transition-none"
              style={{ width: marker.width, transform: `translateX(${marker.left}px)` }}
            />
          ) : null}
          {children}
        </TabsPrimitive.List>
      </TabsSizeContext.Provider>
    </TabsVariantContext.Provider>
  );
}

const tabsTriggerVariants = cva(
  // 201:722 / 202:1159 — a resting tab is --tab-fg and hover lifts it, rather
  // than the muted-to-foreground pair this used. Focus rings in the brand's
  // 50%, the same ring the rest of the system draws.
  // The hovered label's colour and the timing live on the variants: capsule
  // hands its label to a pill that takes 300ms to arrive, and neither is true
  // of the other two.
  "group inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap font-sans font-normal text-(--tab-fg) outline-none transition-[color,background-color,border-color,box-shadow,transform] ease-out unavailable:cursor-not-allowed unavailable:text-(--text-disabled) [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-(--focus-outline)",
  {
    variants: {
      variant: {
        underline:
          "relative rounded-t-xs duration-200 hover:text-(--tab-hover-fg) data-[state=active]:font-bold data-[state=active]:text-(--tab-active-fg)",
        // The pill itself is drawn once by the list and slid between tabs, so
        // an active tab carries only its label.
        // Hover takes the label to the brand rather than --tab-hover-fg: that
        // token is the brand over 50% white, a lift away from a muted rest
        // colour, but --tab-fg is #515353, so it landed the hovered label
        // paler than the tabs beside it. At full brand the row previews what
        // selecting it does. The brand switcher's strip draws the same hover.
        //
        // The label also waits out the pill: at duration-200 against a 300ms
        // travel, the tab being selected was white with the pill two tabs away
        // and the tab being left had gone grey with the pill still on it.
        // 150 of delay then 150 of fade hands the white over where the pill
        // is. Hover has nothing to wait for and takes the delay back off —
        // except on the active tab, which the pointer is sitting on at the
        // moment it stops being hoverable.
        // The wash is a layer of its own, inset 3px, rather than the button's
        // own background: tabs in this track touch, so a full-bleed wash met
        // the active pill edge to edge and the two read as one shape. Its own
        // transition also keeps it out of the label's delayed crossover.
        capsule:
          "relative z-10 rounded-full duration-150 delay-150 motion-reduce:transition-none hover:text-(--tab-active-fg) hover:delay-0 before:pointer-events-none before:absolute before:inset-y-0 before:inset-x-[3px] before:-z-10 before:rounded-full before:bg-(--tab-capsule-hover-bg) before:opacity-0 before:transition-opacity before:duration-150 before:ease-out hover:before:opacity-100 motion-reduce:before:transition-none data-[state=active]:font-bold data-[state=active]:text-white data-[state=active]:hover:text-white data-[state=active]:hover:delay-150 data-[state=active]:hover:before:opacity-0",
        enclosed:
          "rounded-md duration-200 hover:text-(--tab-hover-fg) data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-e1",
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
          // 202:1157 draws a line under a hovered tab too, thinner and in the
          // brand's 50% — the same colour the label takes — where the active
          // one is the Primary ramp ending at --brand-btn-to.
          // Hover only: the active line is the list's own marker now, so this
          // one would sit under it.
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-center scale-x-0 rounded-t-full bg-(--tab-hover-line) opacity-0 transition-[transform,opacity] duration-300 ease-out",
            "group-hover:scale-x-100 group-hover:opacity-100 group-data-[state=active]:hidden",
          )}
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
        "font-sans text-sm text-muted-foreground outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-(--focus-outline)",
        className,
      )}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants, tabsTriggerVariants };
