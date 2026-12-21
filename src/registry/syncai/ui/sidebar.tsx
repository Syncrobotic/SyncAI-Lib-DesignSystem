"use client";

import * as React from "react";
import { ChevronDown, Menu } from "lucide-react";
import { Slot as SlotPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Sidebar — a persistent, vertical primary-navigation shell that stays
 * anchored to the screen for the whole session (Figma "02-4-2-component-
 * Sidebar", node 394:10728). Unlike Menu/Dropdown it is *not* a transient
 * overlay: it owns a real expanded/collapsed ("rail") width state so it can
 * keep a clear sense of hierarchy even while hosting a dense list of links,
 * and it composes from small parts the same way List/Menu do:
 *
 *  - Sidebar: the shell + collapsed/expanded context.
 *  - SidebarHeader / SidebarBrand / SidebarToggle: brand mark + rail toggle.
 *  - SidebarNav / SidebarSection: scrollable body, grouped by an eyebrow label.
 *  - SidebarGroup: a collapsible (native <details>) category — icon + label
 *    + chevron, expands to reveal nested SidebarNestedItem links. Also
 *    doubles as a flat top-level SidebarItem when it has no children.
 *  - SidebarNestedItem: an indented child link under an open SidebarGroup.
 *  - SidebarFooter / SidebarAction / SidebarUser: the CTA button + the
 *    account row pinned to the bottom.
 *
 * Collapsed ("rail") state hides every label (brand, section eyebrows, item
 * text, nested lists) and centers each group's icon, mirroring the Figma
 * icon-only rail variant — no separate icon-only component tree required.
 *
 * Colors are read from the shared --card/--border/--primary/--muted-foreground
 * tokens (see globals.css) so Sidebar automatically follows the docs'
 * forced `.light`/`.dark` preview-panel scoping without any `dark:` variants.
 * ------------------------------------------------------------------------- */

/** Text that shrinks to nothing rather than disappearing. A width of `auto`
 *  cannot be transitioned, so the label rides a grid column going 1fr to 0fr —
 *  the same trick the nested reveal uses vertically. Unmounting it instead was
 *  what made collapsing the rail pop: the width animated for 350ms while
 *  everything inside it left on the first frame. */
function SidebarLabel({
  hidden,
  axis = "x",
  className,
  ...props
}: React.ComponentProps<"span"> & { hidden?: boolean; axis?: "x" | "y" }) {
  return (
    <span
      aria-hidden={hidden || undefined}
      className={cn(
        // minmax(0, …) rather than a bare fr: a track's automatic minimum is
        // min-content, and the label's own padding counts towards that, so it
        // stopped shrinking with 16px still on the clock.
        "grid transition-[grid-template-columns,grid-template-rows,opacity] duration-350 ease-standard motion-reduce:transition-none",
        axis === "x" && "min-w-0",
        axis === "x" && (hidden ? "grid-cols-[minmax(0,0fr)] opacity-0" : "grid-cols-[minmax(0,1fr)] opacity-100"),
        // An eyebrow collapses upwards instead: in the rail it has no width to
        // give, only the line it takes up between the divider and the icons.
        axis === "y" && (hidden ? "grid-rows-[minmax(0,0fr)] opacity-0" : "grid-rows-[minmax(0,1fr)] opacity-100"),
      )}
    >
      <span className={cn("min-w-0 overflow-hidden whitespace-nowrap", className)} {...props} />
    </span>
  );
}

/** The nav row, in the four states 302:922 and 302:923 lay out. Hover and
 *  active share one wash; the bar down the left edge and the label going brand
 *  and bold are what tell them apart, which is why `active` adds to this
 *  string rather than replacing its fill. The bar is inset from the row's top
 *  and bottom, so it is drawn rather than borrowed from border-left, which
 *  would run the full height and eat into the box. */
const sidebarRowClass =
  "relative flex w-full cursor-pointer items-center rounded-xs font-sans transition-colors outline-none " +
  "text-(--sb-item-fg) hover:bg-(--sb-item-bg) focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-(--focus-outline)";

/** The current page: the wash, the label in brand and bold, and a 4px brand
 *  bar down the whole left edge. The row clips to its own radius, so the bar
 *  follows the corners instead of squaring them off. */
const sidebarRowActiveClass =
  // Every row, selected or not, keeps the same 4 on all four corners.
  "overflow-hidden bg-(--sb-item-bg) font-bold text-(--sb-item-active-fg) " +
  "before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-(--brand-active) before:content-['']";

/** A parent that is merely open, or the branch the current page sits in:
 *  307:1892 gives it the brand and nothing else — no wash, no bar. Those
 *  belong to the row you are actually on, which is one of its children. */
const sidebarRowBranchClass = "text-(--sb-item-active-fg)";

interface SidebarContextValue {
  collapsed: boolean;
}

const SidebarContext = React.createContext<SidebarContextValue>({ collapsed: false });

function useSidebarContext() {
  return React.useContext(SidebarContext);
}

export interface SidebarProps extends React.ComponentProps<"aside"> {
  /** Renders the icon-only "rail" state, hiding all labels and nested lists. */
  collapsed?: boolean;
}

function Sidebar({ collapsed = false, className, children, ...props }: SidebarProps) {
  return (
    <SidebarContext.Provider value={{ collapsed }}>
      <aside
        data-slot="sidebar"
        data-collapsed={collapsed || undefined}
        className={cn(
          "group/sidebar flex h-full flex-col overflow-hidden rounded-md border border-(--card-hairline) bg-card text-card-foreground shadow-e2 transition-[width] duration-350 ease-standard motion-reduce:transition-none",
          collapsed ? "w-[72px]" : "w-64",
          className,
        )}
        {...props}
      >
        {children}
      </aside>
    </SidebarContext.Provider>
  );
}

function SidebarHeader({ className, children, ...props }: React.ComponentProps<"div">) {
  const { collapsed } = useSidebarContext();
  return (
    <div
      data-slot="sidebar-header"
      className={cn(
        "flex w-full shrink-0 items-start py-4",
        // The brand stays mounted so it can shrink with the rail, which left
        // the header's gap behind it: 8px of nothing beside a centred toggle
        // is 8px of lean.
        collapsed ? "justify-center gap-0 px-2" : "gap-2 pr-4 pl-6",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export interface SidebarBrandProps extends Omit<React.ComponentProps<"div">, "title"> {
  title: React.ReactNode;
  version?: React.ReactNode;
}

/** Shrinks away in the collapsed rail — there isn't room for wordmark text,
 *  but it leaves with the width rather than before it. */
function SidebarBrand({ title, version, className, ...props }: SidebarBrandProps) {
  const { collapsed } = useSidebarContext();
  return (
    <div
      data-slot="sidebar-brand"
      className={cn("flex min-w-0 flex-col items-start", collapsed ? "flex-none" : "flex-1", className)}
      {...props}
    >
      <SidebarLabel hidden={collapsed} className="font-sans text-lg font-bold text-primary">
        {title}
      </SidebarLabel>
      {version ? (
        <SidebarLabel hidden={collapsed} className="font-sans text-xs text-muted-foreground/80">
          {version}
        </SidebarLabel>
      ) : null}
    </div>
  );
}

function SidebarToggle({
  className,
  onClick,
  ...props
}: Omit<React.ComponentProps<"button">, "children">) {
  const { collapsed } = useSidebarContext();

  return (
    <button
      data-slot="sidebar-toggle"
      type="button"
      aria-label={collapsed ? "展開側邊欄" : "收合側邊欄"}
      onClick={onClick}
      className={cn(
        // 308:665 — the toggle is a circle that shows its fill only under the
        // pointer, and the whole control only appears once the sidebar is
        // hovered. Focus brings it back too, or it would be unreachable by
        // keyboard.
        "flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-(--sb-item-fg)",
        // The rail's hamburger is the only way back, so it is always there;
        // 308:665 only hides the expanded panel's arrow until the sidebar is
        // hovered. Focus brings that one back too, or it would be unreachable
        // by keyboard.
        "transition-[opacity,background-color]",
        !collapsed && "opacity-0 group-hover/sidebar:opacity-100 focus-visible:opacity-100",
        "hover:bg-(--sb-toggle-hover-bg) active:bg-(--sb-toggle-active-bg)",
        "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-(--focus-outline)",
        className,
      )}
      {...props}
    >
      {/* 308:665 draws two glyphs, not one icon flipped: the rail carries a
          hamburger to open, and the expanded panel a chevron tucked against a
          pair of rules to put it away. That second one is the file's own path
          — no lucide icon draws it — so it is inlined, in currentColor. */}
      {collapsed ? (
        <Menu className="size-4" aria-hidden="true" />
      ) : (
        <svg
          viewBox="0 0 21 20"
          fill="none"
          stroke="currentColor"
          // The path carries stroke-opacity 0.8, so the glyph sits a shade
          // under the row colour it inherits rather than matching it outright.
          strokeOpacity={0.8}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-5"
          aria-hidden="true"
        >
          <path d="M7.67008 6.66992L4.33008 9.99992L7.67008 13.3299" />
          <path d="M12 2.5V17.5" />
          <path d="M15.5 2.5V17.5" />
        </svg>
      )}
    </button>
  );
}

function SidebarNav({ className, ...props }: React.ComponentProps<"nav">) {
  const { collapsed } = useSidebarContext();
  return (
    <nav
      data-slot="sidebar-nav"
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto pt-5 transition-[padding] duration-350 ease-standard",
        // 72 of rail less 18 either side leaves the 36 chip the file draws, so
        // a full-width row needs no width of its own to animate.
        collapsed ? "px-4" : "px-4",
        className,
      )}
      {...props}
    />
  );
}

export interface SidebarSectionProps extends React.ComponentProps<"div"> {
  label?: React.ReactNode;
}

/**
 * A non-collapsible eyebrow label grouping a handful of SidebarGroup rows.
 * When collapsed, the label disappears; a labeled, non-first section instead
 * grows a hairline top divider (via `:not(:first-child)`, no JS required) so
 * the rail still visually separates categories.
 */
function SidebarSection({ label, className, children, ...props }: SidebarSectionProps) {
  const { collapsed } = useSidebarContext();
  return (
    <div
      data-slot="sidebar-section"
      className={cn(
        "flex w-full flex-col",
        // The nav already sets 24 between sections, so the divider takes the
        // same 24 underneath it and sits centred in the gap rather than
        // hugging the icons below it.
        collapsed && label && "not-first:border-t not-first:border-border not-first:pt-6",
        className,
      )}
      {...props}
    >
      {label ? (
        // The 16 under the eyebrow lives inside its collapsing box, like the
        // 16 beside a row's label: as a gap on the section it would outlive
        // the text and leave the divider sitting 16 off centre.
        <SidebarLabel
          axis="y"
          hidden={collapsed}
          // 不透明度不是這裡的工具：10px 的字壓到 50% 之後，疊在側邊欄的白底上
          // 量到 2.01:1，深色是 2.62:1，兩邊都遠低於 AA 要的 4.5。全不透明的
          // --muted-foreground 本來就是「次要但讀得到」那一階（5.00 / 6.68），
          // 這一行要的就是它。
          className="pb-4 font-sans text-[10px] tracking-[1px] text-muted-foreground"
        >
          {label}
        </SidebarLabel>
      ) : null}
      <div className="flex w-full flex-col items-end gap-1">{children}</div>
    </div>
  );
}

export interface SidebarGroupProps
  extends Omit<React.ComponentProps<"button">, "children" | "title" | "type"> {
  icon?: React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;
  label: React.ReactNode;
  /** Marks this branch as the one holding the current page — or, with no
   *  children, marks the row itself as the current page. */
  active?: boolean;
  defaultOpen?: boolean;
  /** Nested SidebarNestedItem rows, revealed when the group is open. */
  children?: React.ReactNode;
  /** 把這一列交給 children 那個元素去渲染（框架的 Link，或一個 aria-disabled 的
   *  span）。只有「沒有子項的扁平列」用得上 —— 跟 SidebarNestedItem 同一個約定。 */
  asChild?: boolean;
}

/**
 * A single category row: an icon, a label and — when it has children — a
 * chevron that reveals them under a hairline rail. With no children it is a
 * flat, clickable top-level item (the "Standard Permanent" variant never
 * expands anything).
 *
 * This was a native <details>/<summary>, which needed no JS but could only
 * snap open. The reveal is a grid row going 0fr to 1fr instead, which is the
 * one way to transition to a height nobody has measured; the button keeps the
 * expanded/collapsed state in aria-expanded, which <summary> gave for free.
 */
function SidebarGroup({
  icon: Icon,
  label,
  active,
  defaultOpen,
  asChild = false,
  className,
  children,
  onClick,
  ...props
}: SidebarGroupProps) {
  const { collapsed } = useSidebarContext();
  // asChild 時 children 是要被合併進去的那個元素（通常是框架的 Link），不是巢狀
  // 子項 —— 一個連結不會同時是一個可以展開的分類。
  const nested = asChild ? null : children;
  const hasChildren = Boolean(nested);
  const [open, setOpen] = React.useState(Boolean(defaultOpen));
  const showChildren = hasChildren && open && !collapsed;
  const Comp = asChild ? SlotPrimitive.Root : "button";

  return (
    <div
      data-slot="sidebar-group"
      data-state={active ? "active" : undefined}
      data-open={showChildren ? "" : undefined}
      className={cn("flex w-full flex-col items-end", className)}
    >
      {/* One row in both states, rather than a button in the panel and a inert
          div in the rail. It is what makes the rail clickable, and what lets
          the label retract into the icon instead of the whole row being
          swapped for a different one mid-transition. */}
      <Comp
        {...(asChild ? null : { type: "button" as const })}
        data-slot="sidebar-group-trigger"
        // 收合時整列只剩一個 aria-hidden 的圖示 —— 標籤被 SidebarLabel 藏起來了，
        // 讀螢幕的人聽到的是一顆沒有名字的按鈕。把 label 借過來當名字；它不是
        // 字串時借不了，那種情況呼叫端要自己給 aria-label。
        aria-label={collapsed && typeof label === "string" ? label : undefined}
        aria-expanded={hasChildren && !collapsed ? open : undefined}
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented || !hasChildren || collapsed) return;
          setOpen((value) => !value);
        }}
        className={cn(
          sidebarRowClass,
          "h-9 text-sm transition-[background-color,color,border-radius] duration-350 ease-standard",
          // The rail's chip is rounder than a row in the panel: 8, against 4.
          collapsed ? "justify-center rounded-sm px-0" : "justify-between px-3",
          active &&
            (collapsed
              ? "bg-(--brand-active) text-white hover:bg-(--brand-active)"
              : // A group with children never wears the selection itself — the
                // child does — so `active` only lifts its colour. Without
                // children it is a leaf, and the selection is its own.
                hasChildren
                ? sidebarRowBranchClass
                : sidebarRowActiveClass),
        )}
        {...props}
      >
        {/* Slottable 標出「要被合併的元素在這裡」，其餘的兄弟節點就變成它的內容
            —— 呼叫端只要給一個空的 <Link href>，圖示與標籤仍然由這裡排。 */}
        {asChild ? <SlotPrimitive.Slottable>{children}</SlotPrimitive.Slottable> : null}
        <span className="flex min-w-0 items-center">
          {Icon ? <Icon className="size-5 shrink-0" aria-hidden="true" /> : null}
          {/* The 16 of gap lives inside the collapsing box, so it leaves with
              the text rather than holding the icon off centre. */}
          <SidebarLabel hidden={collapsed} className="pl-4 text-left">
            {label}
          </SidebarLabel>
        </span>
        {hasChildren ? (
          <SidebarLabel hidden={collapsed}>
            {/* 16，對齊這條軌自己的選單鈕。原本是 10 —— 全系統最小的一個箭頭，
                而且是這個檔案裡唯一沒有標註 Figma 節點的尺寸，其餘的測量都有。
                旁邊的分類圖示是 20，10 的箭頭在它旁邊讀起來不像一個可以按的東西。 */}
            <ChevronDown
              className={cn(
                "size-4 shrink-0 transition-transform duration-350 ease-standard",
                showChildren && "rotate-180",
              )}
              aria-hidden="true"
            />
          </SidebarLabel>
        ) : null}
      </Comp>
      {hasChildren ? (
        <div
          className={cn(
            // The rows carry the height; the content fades and lifts with them
            // so the reveal reads as one movement settling rather than a block
            // sliding out. One curve both ways — accelerating on the way out
            // made the close snap away at the end.
            "grid w-full transition-[grid-template-rows] duration-350 ease-standard motion-reduce:transition-none",
            showChildren ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
          )}
        >
          <div
            // Closed, the list is still in the DOM so it can animate; `inert`
            // takes it out of the tab order and the accessibility tree while
            // it is, which `overflow-hidden` on its own does not.
            inert={!showChildren}
            className={cn(
              "overflow-hidden transition-[opacity,transform] duration-350 ease-standard motion-reduce:transition-none",
              showChildren ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0",
            )}
          >
            {/* 906:13422 — the children sit 4 under the row. The rail is
                indented 20 from the row's edge and the rows another 29 from
                the rail, so the active child's bar reads as its own mark
                rather than a thickening of the rail. */}
            <div className="mt-1 ml-5 flex flex-col items-start gap-1 border-l border-border py-1 pl-7">
              {nested}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export interface SidebarNestedItemProps extends React.ComponentProps<"a"> {
  active?: boolean;
  /** Hands the styles to the child — a framework's own Link, typically.
   *  跟 TopBarLink 同一個約定。 */
  asChild?: boolean;
}

/** An indented child link under an open SidebarGroup. */
function SidebarNestedItem({ active, asChild = false, className, ...props }: SidebarNestedItemProps) {
  const Comp = asChild ? SlotPrimitive.Root : "a";
  return (
    <Comp
      data-slot="sidebar-nested-item"
      aria-current={active ? "page" : undefined}
      className={cn(
        sidebarRowClass,
        // 906:13424 — a child's label starts at the row's own left edge; only
        // the current one is pushed in, by the bar and the padding that
        // follows it.
        // 字級刻意離開檔案的 12px：子項目跟父項目一樣是導覽文字，12 在桌機上
        // 讀起來比它該有的層級更小一階。收到 14（列高 30 → 32 跟著長）。
        "h-8 text-sm text-[color:var(--sb-nested-fg,var(--sb-item-fg))]",
        active ? cn(sidebarRowActiveClass, "pl-3") : "pl-0",
        className,
      )}
      {...props}
    />
  );
}

function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      // 307:1718 puts the hairline under the action, not over it: the button
      // belongs to the nav above, and the account row is what the line sets
      // apart. `divide-y` draws it between whatever children a caller passes.
      className={cn("flex w-full shrink-0 flex-col items-center divide-y divide-border", className)}
      {...props}
    />
  );
}

function SidebarAction({ className, children, ...props }: React.ComponentProps<"a">) {
  const { collapsed } = useSidebarContext();
  if (collapsed) return null;
  return (
    <div className="w-full px-6 pt-4 pb-4">
      <a
        data-slot="sidebar-action"
        className={cn(
          "flex items-center justify-center gap-2 rounded-sm border border-primary/20 bg-primary/5 py-2 font-sans text-xs font-bold text-primary backdrop-blur-sm transition-colors hover:bg-primary/10",
          className,
        )}
        {...props}
      >
        {children}
      </a>
    </div>
  );
}

export interface SidebarUserProps extends Omit<React.ComponentProps<"div">, "role"> {
  name: React.ReactNode;
  role?: React.ReactNode;
  avatar?: React.ReactNode;
  /** Trailing affordance, e.g. a `MoreVertical`-triggered account menu. */
  action?: React.ReactNode;
}

function SidebarUser({ name, role, avatar, action, className, ...props }: SidebarUserProps) {
  const { collapsed } = useSidebarContext();
  return (
    <div
      data-slot="sidebar-user"
      className={cn(
        "flex w-full items-center gap-4 px-4 py-2",
        collapsed ? "flex-col justify-center" : "justify-between",
        className,
      )}
      {...props}
    >
      {/* 307:1718's rail keeps only the trailing action — an avatar with no
          name beside it says nothing the icons above it have not. */}
      <div className={cn("flex min-w-0 items-center gap-4", collapsed && "hidden")}>
        {avatar}
        {!collapsed ? (
          <div className="flex min-w-0 flex-col items-start leading-[1.2] tracking-[0.6px]">
            <span className="truncate font-sans text-xs font-semibold text-foreground">{name}</span>
            {/* 同上：70% 在亮色是 2.80:1。層級靠的是字級與字重，不是把字調淡。 */}
            {role ? <span className="truncate font-sans text-[10px] text-muted-foreground">{role}</span> : null}
          </div>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export {
  Sidebar,
  SidebarHeader,
  SidebarBrand,
  SidebarToggle,
  SidebarNav,
  SidebarSection,
  SidebarGroup,
  SidebarNestedItem,
  SidebarFooter,
  SidebarAction,
  SidebarUser,
  useSidebarContext,
};
