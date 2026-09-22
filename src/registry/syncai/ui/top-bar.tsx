"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { ChevronDown, Search } from "lucide-react";
import { Slot as SlotPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";
import { SearchInput } from "@/registry/syncai/ui/search-input";

/* ---------------------------------------------------------------------------
 * Top Bar — website 389:10021, six compositions off one shell:
 *   01 Standard Global   854:11335 / 854:11394
 *   02 Tabbed Navigation 389:10116 / 389:10118
 *   03 Contextual Action 855:11368 / 854:11501
 *   04 Workspace         854:11600 / 854:11584
 *   05 Minimal Public    854:11618 / 854:11656
 *   06 Transparent       389:10156 / 389:10158
 *
 * All six are the same box: 16 of radius, a hairline border, 25 of side
 * padding and 72 of height (64 where the bar carries no chip or search
 * field). What changes is what sits in it, so the shell takes slots rather
 * than props — a brand, a nav, a title, an actions cluster — and the page
 * composes them.
 *
 * The bar is a rounded shell rather than a full-bleed header because that is
 * what the file draws, and because variant 06 keeps the same shape when it
 * frosts. A real app would drop the radius and keep the bottom edge; the
 * shell takes `className`, so that is one class away.
 * ------------------------------------------------------------------------- */

const topBarVariants = cva(
  "flex w-full items-center gap-6 rounded-[16px] border px-[25px] transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 ease-standard",
  {
    variants: {
      size: {
        // 64 where the bar is only a logo and a nav (02, 05), 72 otherwise.
        md: "h-16",
        lg: "h-18",
      },
      surface: {
        solid: "border-(--tbar-border) bg-(--tbar-bg)",
        // 389:10156 — the scrolled half of variant 06: the same border over a
        // 60% fill and a 12px blur, so whatever it is sitting on shows through.
        glass: "border-(--tbar-border) bg-(--tbar-glass-bg) backdrop-blur-[12px]",
        transparent: "border-transparent bg-transparent",
      },
    },
    defaultVariants: { size: "lg", surface: "solid" },
  },
);

export interface TopBarProps
  extends React.ComponentProps<"header">,
    VariantProps<typeof topBarVariants> {}

function TopBar({ className, size, surface, ...props }: TopBarProps) {
  return (
    <header
      data-slot="top-bar"
      data-surface={surface ?? "solid"}
      className={cn(topBarVariants({ size, surface }), className)}
      {...props}
    />
  );
}

/** A cluster inside the bar — the file gives both the brand side and the
 *  actions side a 16px gap (291:584 / 291:621). */
function TopBarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="top-bar-group" className={cn("flex min-w-0 items-center gap-4", className)} {...props} />;
}

/** 296:869 — the page title a workspace bar carries instead of a logo. */
function TopBarTitle({ className, ...props }: React.ComponentProps<"h2">) {
  return (
    <h2
      data-slot="top-bar-title"
      className={cn("truncate font-sans text-[18px] font-medium text-(--tbar-title-fg)", className)}
      {...props}
    />
  );
}

function TopBarNav({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      data-slot="top-bar-nav"
      className={cn("flex min-w-0 items-center gap-6", className)}
      {...props}
    />
  );
}

export interface TopBarLinkProps extends React.ComponentProps<"a"> {
  active?: boolean;
  /** Hands the styles to the child — a framework's own Link, typically. */
  asChild?: boolean;
}

/**
 * 795:10694 / 795:10690, with the four states matrixed at 312:5206 — the
 * anchor grey at 80% resting, the brand at half strength on hover (white at
 * half on dark: the file dims rather than lifts), a 2px outline at 75% brand
 * on focus, and a selection that goes bold and brand over a 2px rule 4px
 * below the text. The library draws all four at 16.
 *
 * 4 rather than the 6 the file names, because Figma paints that 2px rule
 * *inside* the padding (the selected box is 24: 18 of text, 6 of padding, the
 * last 2 of it the rule) while CSS puts a border outside it. 6 here would draw
 * the gap the file leaves plus the rule's own width.
 *
 * The file sets these at 12/18, which is small for a bar this wide; by request
 * they run at 16/24 instead. Everything else about them is the file's.
 *
 * The rule is on every link as a transparent border rather than only on the
 * selected one: the file lets the selected label sit 3px higher than its
 * neighbours (one box is 24 tall, the others 18, all centred), which reads as
 * a misalignment rather than as emphasis. Tabs' underline variant makes the
 * same trade.
 */
function TopBarLink({ className, active, asChild = false, ...props }: TopBarLinkProps) {
  const Comp = asChild ? SlotPrimitive.Root : "a";
  return (
    <Comp
      data-slot="top-bar-link"
      data-active={active || undefined}
      aria-current={active ? "page" : undefined}
      className={cn(
        "border-b-2 border-transparent pb-[4px] font-sans text-[16px]/[24px] whitespace-nowrap text-(--tbar-link-fg) outline-none transition-colors duration-200 ease-out",
        // Hover belongs to the links you could go to. The one you are already
        // on holds its colour — 312:5206 pairs hover with the default state,
        // never with the selected one.
        !active && "hover:text-(--tbar-link-hover-fg)",
        // 312:5200 draws the focus ring as a 2px outline on an 8 radius, sat
        // right against the label — an outline rather than a ring so it does
        // not have to clear the rule the selected state carries.
        // `outline-(--var)` is ambiguous between width and colour and silently
        // does nothing; the bracket form says which.
        // `outline-(--var)` is ambiguous between width and colour and silently
        // does nothing; the bracket form says which. The style has to be
        // restated too, or the base `outline-none` leaves it at style: none
        // and a 2px outline in the right colour draws nothing at all.
        "focus-visible:rounded-[8px] focus-visible:outline-2 focus-visible:[outline-style:solid] focus-visible:outline-offset-0 focus-visible:outline-[color:var(--tbar-focus-ring)]",
        active && "border-(--tbar-link-active-line) font-bold text-(--tbar-link-active-fg)",
        className,
      )}
      {...props}
    />
  );
}

/**
 * 291:607 — the workspace chip beside the logo: 8 of radius, a glass rake on a
 * lilac hairline, a label and a chevron. It is a button
 * because it opens something in every composition that carries it; hand it to
 * a DropdownMenu trigger with `asChild` and it keeps these styles.
 */
function TopBarWorkspace({ className, children, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="top-bar-workspace"
      className={cn(
        "flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-[8px] border border-(--tbar-chip-border) px-[9px]",
        "bg-[image:var(--tbar-chip-bg)] shadow-[var(--tbar-chip-shadow)] backdrop-blur-[var(--tbar-chip-blur)]",
        // The file sets 10/15 in a 28 chip, which was legible beside a 12px
        // nav and is not beside a 16px one. 14/20 in a 32 chip keeps it the
        // quieter of the two without making it a label you have to lean in
        // for; the padding goes horizontal-only so the height rules.
        "font-sans text-[14px]/[20px] whitespace-nowrap text-(--tbar-chip-fg) outline-none",
        "transition-[border-color,box-shadow] duration-200 ease-out",
        "hover:border-(--tbar-link-active-line) focus-visible:ring-2 focus-visible:ring-(--tbar-ring)",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0",
        className,
      )}
      {...props}
    >
      {children}
      <ChevronDown className="size-[18px]" aria-hidden="true" />
    </button>
  );
}

/**
 * The bare 20px glyphs of the actions cluster. The file draws no box around
 * them at all, so the hover wash and the pointer target are a pseudo-element
 * reaching 4px past the glyph: the button keeps its 20px layout box, which is
 * what makes the row's 16px gaps come out at 16, while the target is 28.
 * Negative margins would have bought the same target and taken 8 off every gap
 * around it.
 *
 * The glyph is positioned too, so it paints over the wash on DOM order rather
 * than on a z-index that would need its own stacking context.
 */
function TopBarIconButton({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="top-bar-icon-button"
      className={cn(
        "relative flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-(--tbar-link-fg) outline-none",
        "transition-colors duration-200 ease-out hover:text-(--tbar-icon-hover-fg)",
        "before:absolute before:-inset-1 before:rounded-full before:transition-colors before:duration-200 before:ease-out",
        "hover:before:bg-(--tbar-icon-hover-bg) focus-visible:before:ring-2 focus-visible:before:ring-(--tbar-ring)",
        "[&_svg]:pointer-events-none [&_svg]:relative [&_svg:not([class*='size-'])]:size-5",
        className,
      )}
      {...props}
    />
  );
}


export interface TopBarSearchProps {
  /** Controlled when the caller has something that must yield to the field. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  placeholder?: string;
  label?: string;
  /** How wide the field sweeps out to. */
  openWidth?: number;
  className?: string;
}

/**
 * A magnifier that opens a field rather than going somewhere.
 *
 * Nothing in the row moves for it: the field is absolute, anchored to the
 * glyph's own 20px slot, and sweeps out leftwards over whatever space is
 * there. An earlier pass had the field and the bar's nav both changing width
 * at once, which put a growing field on top of a nav that was still there and
 * being clipped mid-word — hence `onOpenChange`, so a caller with something in
 * the way can fade it out instead of being shoved.
 *
 * The three parts are staggered rather than simultaneous, so there is never a
 * frame with a half-faded glyph sitting on a half-open field. Nothing clips
 * the field either: a clipping box squared off the focus ring the Input draws
 * 3px past its radius. Its own padding holds it at 64 when the width goes to
 * zero, and the fade covers that stub at either end.
 *
 * The field is SearchInput at its own size; only the width comes from here.
 * Whichever part is out of play is `inert`, so a closed field is no tab stop
 * and an open one leaves no hidden button behind it. Escape closes it, so does
 * leaving it empty.
 */
function TopBarSearch({
  open: openProp,
  onOpenChange,
  placeholder = "輸入關鍵字...",
  label = "搜尋",
  openWidth = 260,
  className,
}: TopBarSearchProps) {
  const [ownOpen, setOwnOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const field = React.useRef<HTMLInputElement>(null);
  const open = openProp ?? ownOpen;

  const setOpen = (next: boolean) => {
    setOwnOpen(next);
    onOpenChange?.(next);
  };

  return (
    <div data-slot="top-bar-search" className={cn("relative flex w-5 items-center", className)}>
      <div
        inert={open}
        className={cn(
          "transition-opacity duration-150 ease-out motion-reduce:transition-none",
          open ? "opacity-0" : "opacity-100 delay-150",
        )}
      >
        <TopBarIconButton
          aria-label={label}
          aria-expanded={open}
          onClick={() => {
            setOpen(true);
            // The field is already mounted, just zero-width, so it can take
            // focus in the same turn the sweep starts.
            requestAnimationFrame(() => field.current?.focus());
          }}
        >
          <Search aria-hidden="true" />
        </TopBarIconButton>
      </div>

      <div
        inert={!open}
        className={cn(
          "absolute top-1/2 right-0 -translate-y-1/2",
          "transition-opacity duration-200 ease-out motion-reduce:transition-none",
          open ? "opacity-100 delay-100" : "opacity-0",
        )}
      >
        <SearchInput
          ref={field}
          value={query}
          onValueChange={setQuery}
          placeholder={placeholder}
          aria-label={label}
          className="transition-[width] duration-300 ease-standard motion-reduce:transition-none"
          style={{ width: open ? openWidth : 0 }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setQuery("");
              setOpen(false);
            }
          }}
          onBlur={() => {
            if (query === "") setOpen(false);
          }}
        />
      </div>
    </div>
  );
}

export {
  TopBar,
  TopBarGroup,
  TopBarIconButton,
  TopBarLink,
  TopBarNav,
  TopBarSearch,
  TopBarTitle,
  TopBarWorkspace,
  topBarVariants,
};
