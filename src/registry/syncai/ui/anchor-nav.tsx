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
 * Colours are --an-* custom properties scoped per :root/.dark/.light (see
 * globals.css), so AnchorNav follows the docs' forced `.light`/`.dark`
 * preview panels without any `dark:` variants. The one exception is the
 * active capsule, which borrows the Primary button's ramp and glow rather
 * than restating them.
 * ------------------------------------------------------------------------- */

type AnchorNavVariant = "vertical" | "horizontal" | "marketing";

interface AnchorNavContextValue {
  variant: AnchorNavVariant;
  activeHref?: string;
  onNavigate?: (href: string) => void;
  scrollRoot?: HTMLElement | null;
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
function useScrollSpy(hrefs: string[] | undefined, offset: number, root: Element | null) {
  const [activeHref, setActiveHref] = React.useState<string | undefined>(undefined);
  // The effect keys off the joined hrefs rather than the array — a caller
  // passing a fresh literal every render would otherwise re-subscribe every
  // render — and reads the list back out of that key, so there is one source
  // of truth and no ref to smuggle it in.
  const key = hrefs?.join("|") ?? "";

  React.useEffect(() => {
    if (!key || typeof document === "undefined") return;
    const list = key.split("|");

    const targets = list
      .map((href) => ({ href, el: document.querySelector(href) }))
      .filter((target): target is { href: string; el: Element } => Boolean(target.el));
    if (targets.length === 0) return;

    // The last section is often too short to ever reach the observed band:
    // the page runs out of scroll while its top is still halfway down the
    // screen, and the rail sticks on the section before it. The bottom of the
    // scroll IS that section's position, so say so.
    const metrics = () => (root as HTMLElement | null) ?? document.documentElement;
    const atBottom = () => {
      const el = metrics();
      return el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
    };
    const resolveBottom = () => {
      if (!atBottom()) return false;
      setActiveHref(targets[targets.length - 1].href);
      return true;
    };

    // 選哪一段，只有這一條規則：帶子起點之上最後一個段落。observer 與捲動事件
    // 都叫它，所以兩邊永遠一致 —— 各算各的會在交界處互相覆蓋，高亮來回跳。
    const resolveByPosition = () => {
      const band = (root ? root.getBoundingClientRect().top : 0) + offset;
      let current = targets[0];
      for (const target of targets) {
        if (target.el.getBoundingClientRect().top - 1 <= band) current = target;
      }
      setActiveHref(current.href);
    };

    const observer = new IntersectionObserver(
      () => {
        if (resolveBottom()) return;
        resolveByPosition();
      },
      // `root` lets the sections live in their own scroller instead of the
      // page — without it every section of a scrolled panel counts as
      // on-screen at once and the spy never moves.
      { root, rootMargin: `-${offset}px 0px -70% 0px`, threshold: 0 },
    );

    targets.forEach((target) => observer.observe(target.el));

    const scroller: HTMLElement | Window = (root as HTMLElement | null) ?? window;
    // 捲動時也重算，不是只問「是不是到底了」。observer 只在「進出觀測帶」的那一
    // 刻回報，而 resolveBottom 會在捲到底時把最後一段鎖成選中 —— 接著從底部往回
    // 捲一小段，或點一下倒數第二個錨點（它本來就落在底部附近），帶子裡的段落從
    // 頭到尾沒換過，observer 一次都不會觸發，鎖定就解不開：畫面捲走了，高亮卻留
    // 在最後一段。
    const onScroll = () => {
      if (resolveBottom()) return;
      resolveByPosition();
    };
    scroller.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      scroller.removeEventListener("scroll", onScroll);
    };
  }, [key, offset, root]);

  return activeHref;
}

/**
 * Measures the active item inside the nav so a single marker can travel
 * between items instead of being torn down with one and rebuilt on the next.
 * That teardown was what made switching look abrupt: the rail segment blinked
 * from row to row and the capsule's gradient — a background-image, which no
 * transition interpolates — snapped on and off.
 *
 * The nav is held in state rather than a ref so the effect can depend on it,
 * and the measurement lands inside a rAF so nothing sets state straight from
 * the effect body. The marker is only rendered once measured, so it mounts at
 * its final place and animates only on the moves after that.
 */
function useActiveMarker(navEl: HTMLElement | null, variant: AnchorNavVariant, activeHref: string | undefined) {
  const [marker, setMarker] = React.useState<{ start: number; cross: number; size: number } | null>(null);

  React.useEffect(() => {
    if (!navEl) return;
    let raf = 0;
    const measure = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const item = navEl.querySelector<HTMLElement>('[data-slot="anchor-nav-item"][data-active]');
        if (!item) {
          setMarker(null);
          return;
        }
        setMarker(
          variant === "vertical"
            ? { start: item.offsetTop, cross: 0, size: item.offsetHeight }
            : { start: item.offsetLeft, cross: item.offsetTop, size: item.offsetWidth },
        );
      });
    };
    measure();
    // Re-measure when the nav reflows: a wrapped row, a font swap, a panel
    // resized under it. The observer fires once on attach, which is the
    // first measurement.
    const observer = new ResizeObserver(measure);
    observer.observe(navEl);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [navEl, variant, activeHref]);

  return marker;
}

const anchorNavVariants = cva("relative flex", {
  variants: {
    variant: {
      // 418:14700 — a 1px rail, items 32 apart, 16 down the top and bottom
      // and the labels 17 clear of the line.
      vertical: "flex-col items-start gap-8 border-l border-(--an-rail) py-4 pl-4",
      // 418:14671 — a 5px track around tabs that touch, over a 6px blur.
      horizontal: [
        "w-fit items-center gap-0 rounded-full p-1",
        "border border-(--an-track-border) bg-(--an-track-bg)",
        "shadow-[var(--an-track-shadow)] backdrop-blur-[6px]",
      ].join(" "),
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
  /** The element the sections scroll inside, if not the page. Both the scrollspy and
   *  the click-to-scroll use it, so a demo or a panel can hold its own scroller. */
  scrollRoot?: HTMLElement | null;
  /** Fires whenever an item is activated, whether by click or by the scrollspy. */
  onNavigate?: (href: string) => void;
}

function AnchorNav({
  variant = "vertical",
  activeHref: activeHrefProp,
  spyHrefs,
  spyOffset = 96,
  scrollRoot = null,
  onNavigate,
  className,
  children,
  ...props
}: AnchorNavProps) {
  const spiedHref = useScrollSpy(activeHrefProp ? undefined : spyHrefs, spyOffset, scrollRoot);
  const activeHref = activeHrefProp ?? spiedHref;
  const resolvedVariant = variant ?? "vertical";
  const [navEl, setNavEl] = React.useState<HTMLElement | null>(null);
  const marker = useActiveMarker(navEl, resolvedVariant, activeHref);

  return (
    <AnchorNavContext.Provider value={{ variant: resolvedVariant, activeHref, onNavigate, scrollRoot }}>
      <nav
        ref={setNavEl}
        data-slot="anchor-nav"
        data-variant={resolvedVariant}
        className={cn(anchorNavVariants({ variant: resolvedVariant }), className)}
        {...props}
      >
        {/* First in the DOM, and unpositioned relative to the items, so the
            labels paint over it. */}
        {marker && resolvedVariant === "vertical" ? (
          <span
            data-slot="anchor-nav-marker"
            aria-hidden="true"
            // 418:14709 — a square 2px segment of the rail, the length of the
            // row, glowing. It stays the brand on dark, where the label has
            // gone white, so it is --an-marker and not the mode-flipping
            // --primary. -1px of left puts it over the rail's own hairline.
            className="pointer-events-none absolute top-0 left-[-1px] w-0.5 bg-(--an-marker) shadow-[var(--an-marker-glow)] transition-[transform,height] duration-300 ease-standard"
            style={{ height: marker.size, transform: `translateY(${marker.start}px)` }}
          />
        ) : null}
        {marker && resolvedVariant === "horizontal" ? (
          <span
            data-slot="anchor-nav-marker"
            aria-hidden="true"
            // The capsule is the Primary button's own ramp, border and glow —
            // 418:14672's gradient and 0 10px 30px -10px drop are exactly
            // --btn-gradient-primary and --btn-glow-primary — plus the inset
            // highlight along its top edge. --btn-border-primary, not
            // primary/30: --primary lightens on dark and the file keeps this
            // hairline at rgba(83,71,168,.3) in both.
            className="pointer-events-none absolute top-0 left-0 h-10 rounded-full border border-(--btn-border-primary) bg-[image:var(--btn-gradient-primary)] shadow-[0_10px_30px_-10px_rgba(45,36,99,0.08),inset_0_1px_1px_1px_rgba(255,255,255,0.08)] transition-[transform,width] duration-300 ease-standard"
            style={{ width: marker.size, transform: `translate(${marker.start}px, ${marker.cross}px)` }}
          />
        ) : null}
        {children}
      </nav>
    </AnchorNavContext.Provider>
  );
}

const anchorNavItemVariants = cva(
  // The label's colour rides the marker: same 300ms and same curve, so a tab
  // going white and the capsule arriving under it are one movement rather than
  // two that finish 100ms apart.
  "group relative inline-flex shrink-0 cursor-pointer items-center whitespace-nowrap font-sans outline-none transition-[color,background-color,box-shadow] duration-300 ease-standard focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-(--focus-outline)",
  {
    variants: {
      variant: {
        // 418:14701 — each row is a 24 box holding a 14/20 label.
        vertical: "h-6 w-full text-sm leading-[1.2] text-(--an-item-fg)",
        // 418:14672 — 40 tall with 32 of side padding around a 14/20 label.
        // The height is fixed rather than left to the padding because only the
        // active tab has a border: without it that tab would measure 42 and
        // the track would jump 2px every time the selection moved.
        horizontal: "h-10 justify-center rounded-full px-8 text-sm leading-[1.2] text-(--an-tab-fg)",
        // 333:1810 / 333:1822 — 16/18（原本寫 12/18，是把 18 那個行高當成字級讀
        // 了；註解引用的 418:14742 在檔案裡已經不存在）。"active" 就是全強度的
        // 顏色，對比其他項目的 80%（深色是 55%）。
        // 字級與行高寫成 text-base/[18px] 的合體形式：tailwind-merge 把字級與
        // leading 當同一組，拆開寫的話 leading 會被字級的預設行高吃掉。
        marketing: "text-base/[18px] text-(--an-link-fg)",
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
      // Hover belongs to the rows that are not already there. On the active
      // capsule it was repainting a white label with the brand — purple text
      // on a purple fill — because a hover: variant outranks the plain colour
      // the active compound sets.
      { variant: "vertical", active: false, className: "hover:text-(--an-item-active-fg)" },
      { variant: "horizontal", active: false, className: "hover:text-(--an-item-active-fg)" },
      { variant: "marketing", active: false, className: "hover:text-(--an-link-active-fg)" },

      { variant: "vertical", active: true, className: "text-(--an-item-active-fg)" },
      // The capsule itself is drawn once by the nav and slid between tabs, so
      // the active tab carries only its label colour. The label stays regular
      // weight; the fill is what marks it.
      { variant: "horizontal", active: true, className: "text-white" },
      { variant: "marketing", active: true, className: "text-(--an-link-active-fg)" },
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
  const { variant, activeHref, onNavigate, scrollRoot } = useAnchorNavContext();
  const isActive = active ?? activeHref === href;

  function handleClick(event: React.MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented) return;
    onNavigate?.(href);
    if (!href.startsWith("#") || typeof document === "undefined") return;
    const target = document.querySelector(href);
    if (!target) return;
    event.preventDefault();
    if (scrollRoot) {
      // scrollIntoView would walk every scrollable ancestor and drag the page
      // along with the panel; inside a known scroller, move just that one.
      const top = target.getBoundingClientRect().top - scrollRoot.getBoundingClientRect().top + scrollRoot.scrollTop;
      scrollRoot.scrollTo({ top, behavior: "smooth" });
      return;
    }
    target.scrollIntoView({ behavior: "smooth", block: "start" });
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
    </a>
  );
}

export { AnchorNav, AnchorNavItem, anchorNavVariants, anchorNavItemVariants };
