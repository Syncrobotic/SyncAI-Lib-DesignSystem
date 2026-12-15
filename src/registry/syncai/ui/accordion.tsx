import * as React from "react";
import { ChevronDown } from "lucide-react";
import { Accordion as AccordionPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

// SyncAI Component Library › Collapse / Accordion
// Figma — website page 308:4992 against library 211:1506, a 5-state × 2-mode
// matrix (Default, Hover, Focused, Active, Disabled).
//
// Collapse and Accordion are one object drawn once. Only the Radix root differs
// — type="multiple" lets panels open independently, type="single" collapsible
// makes them exclusive — which is why the file has one matrix and the website
// page two sections of it.
//
// Every state is a redirect of one --ac-x-* property on the item shell. All
// four state selectors are written as :has() over the trigger so they tie on
// specificity at (0,2,1); precedence is therefore the order written below —
// hover, focus, open, disabled — rather than Tailwind's emit order. The header
// and the body read the redirected property and never name a state.
//
// Two axes sit on top of that matrix. The glyph can lead the label instead of
// trailing it (AccordionTrigger's iconSide), and the shells can be replaced by
// hairlines between the panels (Accordion's variant) — the second written as
// redirects of the base --ac-* tokens on the root, so every state follows from
// one place instead of five.
//
// Label and icon share --ac-x-fg. That is the file's own doing, not a
// simplification: each of the ten exported plus / minus / chevron / lock glyphs
// carries exactly its variant's label colour, so currentColor covers all of
// them and no icon needs a colour of its own.

/** The file draws every glyph on a 20px box at 1.8px. Lucide's viewBox is 24,
 *  so 1.8 × 24/20 lands the rendered stroke on 1.8 rather than the default's
 *  1.67. Its ChevronDown scales onto Figma's path exactly. */
const GLYPH_STROKE = 2.16;

/** Figma gives the pair as two static variants — a plus (211:2172) and a minus
 *  (211:2173) with the upright simply absent — and specifies no transition
 *  between them, so swapping one glyph for the other read as a jump. The
 *  upright sweeps a quarter turn onto the crossbar instead: the two strokes are
 *  the same bar to within 0.05 (11.67 against 11.72, both centred on the box),
 *  so at 90° it lands exactly on top and what is left is the file's minus.
 *
 *  Authored here rather than taken from Lucide because the two strokes have to
 *  move independently; on the file's own 20.0833 × 20 box, so the 1.8 is the
 *  drawn figure rather than a scaled one. */
function PlusMinusGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20.0833 20" fill="none" aria-hidden="true" className={className}>
      <path d="M4.18403 10H15.8993" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" />
      <path
        d="M10.0417 4.16667V15.8333"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        // fill-box so the turn is about the stroke's own centre rather than the
        // box origin; rotate, not transform, because Tailwind v4's rotate-*
        // sets the rotate property and a transform transition never reaches it.
        className={cn(
          "origin-center [transform-box:fill-box]",
          "transition-[rotate] duration-300 ease-standard motion-reduce:transition-none",
          "group-data-[state=open]/ac:rotate-90",
        )}
      />
    </svg>
  );
}

/** 16 × 21, filled rather than stroked — unlike the rest of the set, this one
 *  has no match in Lucide (whose Lock is a 24-square outline), so it is the
 *  exported path itself, taking its colour from the label like the others. */
function LockGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 21" fill="none" aria-hidden="true" className={className}>
      <path
        d="M2 21C1.45 21 0.979167 20.8042 0.5875 20.4125C0.195833 20.0208 0 19.55 0 19V9C0 8.45 0.195833 7.97917 0.5875 7.5875C0.979167 7.19583 1.45 7 2 7H3V5C3 3.61667 3.4875 2.4375 4.4625 1.4625C5.4375 0.4875 6.61667 0 8 0C9.38333 0 10.5625 0.4875 11.5375 1.4625C12.5125 2.4375 13 3.61667 13 5V7H14C14.55 7 15.0208 7.19583 15.4125 7.5875C15.8042 7.97917 16 8.45 16 9V19C16 19.55 15.8042 20.0208 15.4125 20.4125C15.0208 20.8042 14.55 21 14 21H2ZM2 19H14V9H2V19ZM8 16C8.55 16 9.02083 15.8042 9.4125 15.4125C9.80417 15.0208 10 14.55 10 14C10 13.45 9.80417 12.9792 9.4125 12.5875C9.02083 12.1958 8.55 12 8 12C7.45 12 6.97917 12.1958 6.5875 12.5875C6.19583 12.9792 6 13.45 6 14C6 14.55 6.19583 15.0208 6.5875 15.4125C6.97917 15.8042 7.45 16 8 16ZM5 7H11V5C11 4.16667 10.7083 3.45833 10.125 2.875C9.54167 2.29167 8.83333 2 8 2C7.16667 2 6.45833 2.29167 5.875 2.875C5.29167 3.45833 5 4.16667 5 5V7Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** The root is a union — Radix discriminates `type="single"` against
 *  `type="multiple"` — so this is an intersection rather than an interface;
 *  an interface cannot extend a union. */
export type AccordionProps = React.ComponentProps<typeof AccordionPrimitive.Root> & {
  /** `boxed` draws each panel as its own shell, which is the Figma matrix.
   *  `divided` strips the shells and separates the panels with one hairline
   *  each instead — the same object in a list that has to stay quiet inside a
   *  card or a sidebar that is already drawing its own box. */
  variant?: "boxed" | "divided";
};

function Accordion({ className, variant = "boxed", ...props }: AccordionProps) {
  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      data-variant={variant}
      className={cn(
        "group/ac-root flex w-full flex-col",
        // 8px apart, not on a hairline divider. The 24 on 308:5086 is the gap
        // between its two children — the group of interactive panels and the
        // locked one below it — and the panels inside that group sit 8 apart:
        // 0/195, 203/42, 253/195 on both the light and the dark column.
        variant === "boxed" && "gap-2",
        // The divided style is written here as token redirects rather than as
        // overrides on the item, and that is the whole trick. The item declares
        // `--ac-x-bg: var(--ac-bg)` on itself, so that var() resolves against
        // whatever --ac-bg the item inherits — setting it here reaches every
        // one of the five states without entering the specificity race the
        // :has() selectors below are already settling by write order. Only the
        // things a custom property cannot express — which border edges exist,
        // the inline padding — are left to the group selectors on the item.
        variant === "divided" && [
          // Panels meet on the rule, so there is nothing to space them by.
          "gap-0",
          "[--ac-bg:transparent] [--ac-open-bg:transparent]",
          "[--ac-shadow:0_0_#0000] [--ac-hover-shadow:0_0_#0000] [--ac-open-shadow:0_0_#0000]",
          "[--ac-radius:0px] [--ac-open-radius:0px] [--ac-disabled-radius:0px]",
          // The header wash is a rounded band that belongs to a shell; with no
          // shell to sit in it reads as a stray highlight. The open state keeps
          // its colour and its weight, which is signal enough.
          "[--ac-head-bg:none] [--ac-body-bg:transparent] [--ac-body-blur:0px]",
          "[--ac-disabled-wash:transparent]",
          // A separator that lights up under the pointer is noise: the rule is
          // structure, not feedback. Every state border collapses onto the
          // resting one, and the focus ring — which is a shadow, not a border —
          // is deliberately left alone.
          "[--ac-hover-border:var(--ac-border)] [--ac-focus-border:var(--ac-border)]",
          "[--ac-open-border:var(--ac-border)] [--ac-disabled-border:var(--ac-border)]",
        ],
        className,
      )}
      {...props}
    />
  );
}

function AccordionItem({ className, ...props }: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn(
        "relative overflow-hidden border border-solid",
        "transition-[border-color,box-shadow,background-color,border-radius,padding] duration-300 ease-standard",
        // Resting.
        "[--ac-x-bg:var(--ac-bg)] [--ac-x-border:var(--ac-border)] [--ac-x-fg:var(--ac-fg)]",
        "[--ac-x-shadow:var(--ac-shadow)] [--ac-x-radius:var(--ac-radius)]",
        "[--ac-x-ring:0_0_#0000] [--ac-x-wash:transparent] [--ac-x-pad:0px]",
        // Hover.
        "has-[button:hover]:[--ac-x-border:var(--ac-hover-border)]",
        "has-[button:hover]:[--ac-x-fg:var(--ac-hover-fg)]",
        "has-[button:hover]:[--ac-x-shadow:var(--ac-hover-shadow)]",
        // Focus. The ring rides its own slot in the shadow list so that opening
        // a focused panel — which sets --ac-x-shadow below — does not drop it.
        "has-[button:focus-visible]:[--ac-x-border:var(--ac-focus-border)]",
        "has-[button:focus-visible]:[--ac-x-ring:var(--ac-focus-ring)]",
        // Open. The 1px of padding is what keeps the header's wash off the
        // border; the header gives back the same 1px from its own inline
        // padding, so the label stays on the closed state's 25px.
        "has-[button[data-state=open]]:[--ac-x-bg:var(--ac-open-bg)]",
        "has-[button[data-state=open]]:[--ac-x-border:var(--ac-open-border)]",
        "has-[button[data-state=open]]:[--ac-x-fg:var(--ac-open-fg)]",
        "has-[button[data-state=open]]:[--ac-x-shadow:var(--ac-open-shadow)]",
        "has-[button[data-state=open]]:[--ac-x-pad:1px]",
        // 211:1505 rounds a closed panel to 8 and an open one to 16.
        "has-[button[data-state=open]]:[--ac-x-radius:var(--ac-open-radius)]",
        // Disabled, written last so it outranks the three above at the same
        // specificity. The file gives it no fill at all — just a wash over
        // whatever is behind — and keeps the closed 8 corners.
        "has-[button:disabled]:[--ac-x-bg:transparent]",
        "has-[button:disabled]:[--ac-x-border:var(--ac-disabled-border)]",
        "has-[button:disabled]:[--ac-x-fg:var(--ac-disabled-fg)]",
        "has-[button:disabled]:[--ac-x-radius:var(--ac-disabled-radius)]",
        "has-[button:disabled]:[--ac-x-wash:var(--ac-disabled-wash)]",
        "rounded-[calc(var(--ac-x-radius))] border-[color:var(--ac-x-border)] p-[calc(var(--ac-x-pad))]",
        "bg-[color:var(--ac-x-bg)] bg-[image:linear-gradient(var(--ac-x-wash),var(--ac-x-wash))]",
        "shadow-[var(--ac-x-ring),var(--ac-x-shadow)]",
        // Divided: three of the four edges go, and the last panel gives up its
        // rule so the list ends on content rather than on a line. The open
        // state's 1px of padding goes with them — it exists to hold the
        // header's wash off a border that is no longer there.
        "group-data-[variant=divided]/ac-root:rounded-none",
        "group-data-[variant=divided]/ac-root:border-x-0",
        "group-data-[variant=divided]/ac-root:border-t-0",
        "group-data-[variant=divided]/ac-root:last:border-b-0",
        "group-data-[variant=divided]/ac-root:p-0",
        className,
      )}
      {...props}
    />
  );
}

export interface AccordionTriggerProps extends React.ComponentProps<typeof AccordionPrimitive.Trigger> {
  /** 211:1506 draws the plus/minus pair; the website page's second row of each
   *  section swaps it for a chevron that turns over. Nothing else changes. */
  icon?: "plus" | "chevron";
  /** Which end of the row the glyph sits on. `end` is the Figma matrix. `start`
   *  puts it in front of the label, which is what a nested or narrow list wants:
   *  the glyphs line up in a column the eye can run down, and the open panels
   *  are countable without reading a word. */
  iconSide?: "start" | "end";
}

function AccordionTrigger({
  className,
  children,
  icon = "plus",
  iconSide = "end",
  ...props
}: AccordionTriggerProps) {
  const glyph = props.disabled ? (
    // Dark draws the padlock brighter than the label (211:2180).
    <LockGlyph className="h-[21px] w-4 shrink-0 text-(--ac-disabled-icon)" />
  ) : icon === "chevron" ? (
    // rotate, not transform: Tailwind v4's rotate-* sets the rotate
    // property, so a transform transition would never reach it.
    <ChevronDown
      aria-hidden="true"
      strokeWidth={GLYPH_STROKE}
      className={cn(
        "size-5 shrink-0 transition-[rotate] duration-300 ease-standard motion-reduce:transition-none",
        // No base rotate is needed: the resting value computes to `none`,
        // and Chrome interpolates that against an angle as 0deg — the
        // turn was measured running both ways from it. rotate-0 would
        // not have helped anyway; Tailwind v4 emits `rotate: none` for
        // that too, which the CSSOM confirms.
        "group-data-[state=open]/ac:rotate-180",
      )}
    />
  ) : (
    <PlusMinusGlyph className="size-5 shrink-0" />
  );

  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group/ac flex flex-1 items-center justify-between gap-4 text-left outline-none",
          // row-reverse rather than reordering the DOM: the label stays first
          // in the markup, so selecting the row still copies the question
          // before anything else. The label is flex-1 either way, so there is
          // no free space for justify-* to distribute and the glyph lands hard
          // against whichever edge the direction puts it on.
          iconSide === "start" && "flex-row-reverse",
          "font-sans text-[16px] leading-[1.5] font-semibold text-[color:var(--ac-x-fg)]",
          "px-6 py-2",
          // 300 and the standard curve throughout, so the label, the wash, the
          // glyph and the panel below all travel together. font-weight is in
          // the list because the sans is variable — measured going 600 → 700
          // over the same 300 rather than stepping.
          "transition-[color,font-weight,padding,border-color] duration-300 ease-standard",
          "motion-reduce:transition-none",
          // The wash rides an overlay whose opacity is animated, not the
          // header's own background-image. A gradient behind var() cannot be
          // interpolated: an unregistered custom property swaps discretely, so
          // background-image was arriving at its open value on the first frame
          // — measured alpha 0.05 at t=8ms — while everything else eased.
          "relative isolate",
          "before:absolute before:inset-0 before:-z-10 before:rounded-[inherit]",
          "before:bg-[image:var(--ac-head-bg)] before:opacity-0 before:content-['']",
          "before:transition-opacity before:duration-300 before:ease-standard",
          "motion-reduce:before:transition-none",
          "data-[state=open]:before:opacity-100",
          // Open: the header carries the wash and the rule, and gives up 1px of
          // inline padding to the shell. Its top corners follow the shell's,
          // one pixel tighter, so the wash does not square off inside them.
          "data-[state=open]:font-bold",
          "data-[state=open]:border-b data-[state=open]:border-[color:var(--ac-head-rule)]",
          "data-[state=open]:rounded-t-[max(0px,calc(var(--ac-open-radius)-1px))]",
          "data-[state=open]:px-[24px] data-[state=open]:pt-[8px] data-[state=open]:pb-2",
          // Disabled drops to regular weight and the file's tighter leading. It
          // reaches that leading's 4px back through the padding, because the
          // file gets there instead by pinning the row to a fixed height — 58
          // on light against 55 on dark, which would leave the last row of a
          // stack 14px taller than its siblings, and taller by a different
          // amount in each mode. The row's tallest content is the 21px lock,
          // one more than the label's leading, so 10.5 + 21 + 10.5 + 2 of
          // border keeps it level with the 44 the other four states work out to.
          "disabled:cursor-not-allowed disabled:leading-[20px] disabled:font-normal disabled:py-3",
          // Divided: the rules run the full width, so inset text would read as
          // indented under them. The header's own rule goes too — two hairlines
          // 44px apart is a stripe, not a structure.
          "group-data-[variant=divided]/ac-root:px-0",
          "group-data-[variant=divided]/ac-root:data-[state=open]:px-0",
          "group-data-[variant=divided]/ac-root:data-[state=open]:border-b-0",
          className,
        )}
        {...props}
      >
        <span className="min-w-0 flex-1 truncate">{children}</span>
        {glyph}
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
          "bg-[color:var(--ac-body-bg)] p-4 backdrop-blur-[var(--ac-body-blur)]",
          "group-data-[variant=divided]/ac-root:px-0 group-data-[variant=divided]/ac-root:pt-0",
          // 211:2102 runs the two paragraphs as consecutive lines of one block,
          // so they sit on the 20px leading with nothing between them.
          "font-sans text-[14px] leading-[1.5] text-[color:var(--ac-body-fg)]",
          className,
        )}
      >
        {children}
      </div>
    </AccordionPrimitive.Content>
  );
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
