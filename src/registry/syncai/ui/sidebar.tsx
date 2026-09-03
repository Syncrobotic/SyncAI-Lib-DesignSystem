"use client";

import * as React from "react";
import { ChevronDown, PanelLeftClose, PanelLeftOpen } from "lucide-react";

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
          "flex h-full flex-col overflow-hidden rounded-xl border border-(--card-hairline) bg-card text-card-foreground shadow-e1 transition-[width] duration-200 ease-out",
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
        "flex w-full shrink-0 items-start gap-2 py-4",
        collapsed ? "justify-center px-2" : "pr-4 pl-6",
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

/** Hidden entirely in the collapsed rail — there isn't room for wordmark text. */
function SidebarBrand({ title, version, className, ...props }: SidebarBrandProps) {
  const { collapsed } = useSidebarContext();
  if (collapsed) return null;
  return (
    <div data-slot="sidebar-brand" className={cn("flex min-w-0 flex-1 flex-col items-start", className)} {...props}>
      <h2 className="w-full truncate font-sans text-lg font-bold text-primary">{title}</h2>
      {version ? <p className="font-sans text-xs text-muted-foreground/80">{version}</p> : null}
    </div>
  );
}

function SidebarToggle({
  className,
  onClick,
  ...props
}: Omit<React.ComponentProps<"button">, "children">) {
  const { collapsed } = useSidebarContext();
  const Icon = collapsed ? PanelLeftOpen : PanelLeftClose;
  return (
    <button
      data-slot="sidebar-toggle"
      type="button"
      aria-label={collapsed ? "展開側邊欄" : "收合側邊欄"}
      onClick={onClick}
      className={cn(
        "flex size-5 shrink-0 cursor-pointer items-center justify-center rounded text-muted-foreground transition-colors hover:text-foreground",
        className,
      )}
      {...props}
    >
      <Icon className="size-full" aria-hidden="true" />
    </button>
  );
}

function SidebarNav({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      data-slot="sidebar-nav"
      className={cn("flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 pt-5", className)}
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
        "flex w-full flex-col gap-4",
        collapsed && label && "not-first:mt-1 not-first:border-t not-first:border-border not-first:pt-3",
        className,
      )}
      {...props}
    >
      {label && !collapsed ? (
        <p className="w-full font-sans text-[10px] tracking-[1px] text-muted-foreground/50 uppercase">{label}</p>
      ) : null}
      <div className="flex w-full flex-col items-end gap-1">{children}</div>
    </div>
  );
}

export interface SidebarGroupProps extends Omit<React.ComponentProps<"details">, "children" | "title"> {
  icon?: React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;
  label: React.ReactNode;
  /** Tints the summary row itself as the current selection (a leaf item with no nested list). */
  active?: boolean;
  defaultOpen?: boolean;
  /** Nested SidebarNestedItem rows, revealed when the group is open. */
  children?: React.ReactNode;
}

/**
 * A single category row. Renders as a native `<details>`/`<summary>` so it
 * works with zero JS — clicking the summary toggles the chevron and reveals
 * `children` (SidebarNestedItem rows) indented under a hairline rail. With
 * no `children` it behaves like a flat, clickable top-level item (the
 * "Standard Permanent" Figma variant never expands anything).
 */
function SidebarGroup({
  icon: Icon,
  label,
  active,
  defaultOpen,
  className,
  children,
  ...props
}: SidebarGroupProps) {
  const { collapsed } = useSidebarContext();
  const hasChildren = Boolean(children);

  if (collapsed) {
    return (
      <div
        data-slot="sidebar-group"
        data-state={active ? "active" : undefined}
        className="flex h-9 w-full items-center justify-center"
      >
        {Icon ? (
          <Icon className={cn("size-5", active ? "text-primary" : "text-muted-foreground")} aria-hidden="true" />
        ) : null}
      </div>
    );
  }

  return (
    <details
      data-slot="sidebar-group"
      data-state={active ? "active" : undefined}
      className={cn("group flex w-full flex-col items-end", className)}
      open={defaultOpen}
      {...props}
    >
      <summary
        className={cn(
          "flex h-9 w-full cursor-pointer list-none items-center justify-between rounded-[2px] px-3 py-2 font-sans text-sm transition-colors [&::-webkit-details-marker]:hidden",
          active
            ? "border-l-4 border-primary bg-primary/5 font-bold text-primary"
            : "text-muted-foreground hover:text-foreground",
        )}
      >
        <span className="flex items-center gap-4">
          {Icon ? <Icon className="size-5" aria-hidden="true" /> : null}
          {label}
        </span>
        {hasChildren ? (
          <ChevronDown
            className="size-2.5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
            aria-hidden="true"
          />
        ) : null}
      </summary>
      {hasChildren ? (
        <div className="flex w-full flex-col items-start gap-1 border-l border-border py-1 pl-[29px]">
          {children}
        </div>
      ) : null}
    </details>
  );
}

export interface SidebarNestedItemProps extends React.ComponentProps<"a"> {
  active?: boolean;
}

/** An indented child link under an open SidebarGroup. */
function SidebarNestedItem({ active, className, ...props }: SidebarNestedItemProps) {
  return (
    <a
      data-slot="sidebar-nested-item"
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-[30px] w-full items-center rounded-r border-l-4 px-3 font-sans text-xs transition-colors",
        active
          ? "border-primary bg-primary/5 font-bold text-primary"
          : "border-transparent text-muted-foreground hover:text-foreground",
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
      className={cn("flex w-full shrink-0 flex-col items-center border-t border-border", className)}
      {...props}
    />
  );
}

function SidebarAction({ className, children, ...props }: React.ComponentProps<"a">) {
  const { collapsed } = useSidebarContext();
  if (collapsed) return null;
  return (
    <div className="w-full p-6 pb-2">
      <a
        data-slot="sidebar-action"
        className={cn(
          "flex items-center justify-center gap-2 rounded-lg border border-primary/20 bg-primary/5 py-2 font-sans text-xs font-bold tracking-[1.1px] text-primary uppercase backdrop-blur-sm transition-colors hover:bg-primary/10",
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
      <div className={cn("flex min-w-0 items-center gap-4", collapsed && "flex-col gap-2")}>
        {avatar}
        {!collapsed ? (
          <div className="flex min-w-0 flex-col items-start leading-none tracking-[0.6px]">
            <span className="truncate font-sans text-xs font-semibold text-foreground">{name}</span>
            {role ? <span className="truncate font-sans text-[10px] text-muted-foreground/70">{role}</span> : null}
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
};
