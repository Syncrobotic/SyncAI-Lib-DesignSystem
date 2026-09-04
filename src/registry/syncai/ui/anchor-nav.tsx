"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * AnchorNav — an in-page "table of contents" navigation element for long
 * documents (Figma "02-4-3-component-Anchor Nav", node 418:14584). It runs a
 * bidirectional link with the page: clicking an item smooth-scrolls to its
 * target section, while scrolling the page runs a scrollspy
 * (IntersectionObserver) that re-highlights whichever section is currently in
 * view, keeping the anchor list and the reading position in sync.
 *
 * `variant` (set on AnchorNav, read by every AnchorNavItem via context so
 * consumers don't repeat it per-item) controls the shell:
 *
 *  - vertical (Figma "02. Vertical Rail", the default): a stack of items down
 *    a hairline rail; the active item grows a glowing 2px segment of the rail
 *    and its label lifts to `text-primary` — the canonical sidebar/doc TOC.
 *  - horizontal (Figma "01. Horizontal Sticky"): a frosted, fully-rounded
 *    capsule track — the active item becomes a solid brand-gradient pill,
 *    mirroring Tabs' capsule treatment, meant to stick to the top of the
 *    viewport while scrolling a settings-style page.
 *  - marketing (Figma "03. Marketing Landing"): a plain row of quiet text
 *    links for a landing page's section nav; pair it with a trailing CTA
 *    (e.g. `<Button>`) as an ordinary sibling child — AnchorNav is just a
 *    flex row, so non-AnchorNavItem children lay out fine alongside it.
 *
 * AnchorNavItem resolves its own active state from the parent's `activeHref`
 * (controlled) unless given an explicit `active` prop, and can be indented
 * one level as a nested sub-section via the `nested` prop.
 *
 * Colors are read from the shared --primary/--muted-foreground/--border
 * tokens (see globals.css), so AnchorNav automatically follows the docs'
 * forced `.light`/`.dark` preview-panel scoping without any `dark:` variants.
 * ------------------------------------------------------------------------- */

type AnchorNavVariant = "vertical" | "horizontal" | "marketing";

interface AnchorNavContextValue {
  variant: AnchorNavVariant;
  activeHref?: string;
  onNavigate?: (href: string) => void;
}

const AnchorNavContext = React.createContext<AnchorNavContextValue>({ variant: "vertical" });

function useAnchorNavContext() {
  return React.useContext(AnchorNavContext);
}

/**
 * Observes `document.querySelector(href)` for every href in `hrefs` and
 * returns whichever target is currently intersecting nearest the top of the
 * viewport — the read side of Anchor Nav's bidirectional link. Returns
 * `undefined` (and does nothing) when `hrefs` is omitted, so callers that
 * only need the controlled `activeHref` prop pay no observer cost.
 */
function useScrollSpy(hrefs: string[] | undefined, offset: number) {
  const [activeHref, setActiveHref] = React.useState<string | undefined>(undefined);

  React.useEffect(() => {
    if (!hrefs || hrefs.length === 0 || typeof document === "undefined") return;

    const targets = hrefs
      .map((href) => ({ href, el: document.querySelector(href) }))
      .filter((target): target is { href: string; el: Element } => Boolean(target.el));
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length === 0) return;
        const match = targets.find((target) => target.el === visible[0].target);
        if (match) setActiveHref(match.href);
      },
      { rootMargin: `-${offset}px 0px -70% 0px`, threshold: 0 },
    );

    targets.forEach((target) => observer.observe(target.el));
    return () => observer.disconnect();
  }, [hrefs, offset]);

  return activeHref;
}

const anchorNavVariants = cva("relative flex", {
  variants: {
    variant: {
      vertical: "flex-col items-start gap-8 border-l border-border py-4 pl-[17px]",
      horizontal:
        "w-fit items-center gap-0 rounded-full border border-white/60 bg-primary/[0.06] p-[5px] shadow-[0_1px_2px_0_rgba(0,0,0,0.1)] backdrop-blur-md",
      marketing: "items-center gap-6",
    },
  },
  defaultVariants: { variant: "vertical" },
});

export interface AnchorNavProps extends React.ComponentProps<"nav">, VariantProps<typeof anchorNavVariants> {
  /** Explicit, controlled active anchor (e.g. `"#intro"`). Disables the built-in scrollspy. */
  activeHref?: string;
  /** Section hrefs to observe for automatic scrollspy highlighting; ignored once `activeHref` is set. */
  spyHrefs?: string[];
  /** Pixels to shrink the observed viewport by from the top — offsets a sticky header. */
  spyOffset?: number;
  /** Fires whenever an item is activated, whether by click or by the scrollspy. */
  onNavigate?: (href: string) => void;
}

function AnchorNav({
  variant = "vertical",
  activeHref: activeHrefProp,
  spyHrefs,
  spyOffset = 96,
  onNavigate,
  className,
  children,
  ...props
}: AnchorNavProps) {
  const spiedHref = useScrollSpy(activeHrefProp ? undefined : spyHrefs, spyOffset);
  const activeHref = activeHrefProp ?? spiedHref;
  const resolvedVariant = variant ?? "vertical";

  return (
    <AnchorNavContext.Provider value={{ variant: resolvedVariant, activeHref, onNavigate }}>
      <nav
        data-slot="anchor-nav"
        data-variant={resolvedVariant}
        className={cn(anchorNavVariants({ variant: resolvedVariant }), className)}
        {...props}
      >
        {children}
      </nav>
    </AnchorNavContext.Provider>
  );
}

const anchorNavItemVariants = cva(
  "group relative inline-flex shrink-0 cursor-pointer items-center whitespace-nowrap font-sans outline-none transition-[color,background-color,box-shadow] duration-200 ease-out focus-visible:ring-[3px] focus-visible:ring-ring/50",
  {
    variants: {
      variant: {
        vertical: "w-full text-sm text-muted-foreground hover:text-foreground",
        horizontal: "justify-center rounded-full px-8 py-2.5 text-sm text-muted-foreground hover:text-foreground",
        marketing: "text-xs text-muted-foreground hover:text-foreground",
      },
      active: {
        true: "",
        false: "",
      },
      nested: {
        true: "",
        false: "",
      },
    },
    compoundVariants: [
      { variant: "vertical", active: true, className: "text-primary" },
      {
        variant: "horizontal",
        active: true,
        className:
          "border border-primary/30 bg-primary bg-[image:var(--btn-gradient-primary)] font-bold text-primary-foreground shadow-[var(--btn-glow-primary)]",
      },
      { variant: "marketing", active: true, className: "text-foreground" },
      { variant: "vertical", nested: true, className: "pl-4 text-xs" },
    ],
    defaultVariants: { variant: "vertical", active: false, nested: false },
  },
);

export interface AnchorNavItemProps
  extends Omit<React.ComponentProps<"a">, "href">,
    Pick<VariantProps<typeof anchorNavItemVariants>, "nested"> {
  href: string;
  /** Explicit active override; otherwise derived from the parent AnchorNav's `activeHref`. */
  active?: boolean;
}

/** A single anchor link. Renders as its variant's shell (rail row, capsule pill or plain text link)
 *  and smooth-scrolls to `href` on click, unless the click handler already called `preventDefault()`. */
function AnchorNavItem({
  href,
  active,
  nested = false,
  className,
  children,
  onClick,
  ...props
}: AnchorNavItemProps) {
  const { variant, activeHref, onNavigate } = useAnchorNavContext();
  const isActive = active ?? activeHref === href;

  function handleClick(event: React.MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented) return;
    onNavigate?.(href);
    if (href.startsWith("#") && typeof document !== "undefined") {
      const target = document.querySelector(href);
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }

  return (
    <a
      data-slot="anchor-nav-item"
      data-variant={variant}
      data-active={isActive || undefined}
      data-nested={nested || undefined}
      href={href}
      aria-current={isActive ? "true" : undefined}
      onClick={handleClick}
      className={cn(anchorNavItemVariants({ variant, active: isActive, nested }), className)}
      {...props}
    >
      {children}
      {variant === "vertical" && isActive ? (
        <span
          aria-hidden="true"
          className="absolute top-0 -left-[18px] h-full w-0.5 rounded-full bg-primary shadow-[0_0_8px_0_color-mix(in_srgb,var(--brand-active)_50%,transparent)]"
        />
      ) : null}
    </a>
  );
}

export { AnchorNav, AnchorNavItem, anchorNavVariants, anchorNavItemVariants };
