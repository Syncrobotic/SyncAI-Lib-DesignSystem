"use client";

import * as React from "react";
import { Search } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Command Palette — the system's global, keyboard-first "spotlight" launcher.
 * Follows the Figma "Command Palette" spec (node 554:7970): a search row up
 * top, a scrollable list of commands grouped by category (icon + label +
 * optional description + optional keyboard-shortcut hint), and a footer
 * strip of navigation hints (↑↓ 導覽 · ↵ 選取 · Esc 關閉).
 *
 * Built on Radix `Dialog` (unified `radix-ui` package) for focus trapping,
 * scroll locking, and portal rendering — the same foundation `Dialog` and
 * `Drawer` use. Filtering reuses the same hand-built `normalize`/`includes`
 * substring-match approach as `combobox.tsx` (`filterOptions`), applied here
 * across a list of `{ heading, items[] }` groups instead of a flat option
 * array, with groups collapsing out entirely once none of their items match.
 *
 * Colors come from the shared --popover/--popover-foreground/--input/--muted
 * tokens, so `CommandPaletteContent` automatically follows the docs' forced
 * `.light`/`.dark` scoping — as long as it stays inside that scope (Radix
 * portals to `document.body` by default; pass `container` to keep content
 * inside a themed ancestor when needed).
 * ------------------------------------------------------------------------- */

function CommandPalette({ ...props }: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="command-palette" {...props} />;
}

function CommandPaletteTrigger({ ...props }: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="command-palette-trigger" {...props} />;
}

function CommandPalettePortal({ ...props }: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="command-palette-portal" {...props} />;
}

function CommandPaletteOverlay({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="command-palette-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-black/50 backdrop-blur-[6px] data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
        className,
      )}
      {...props}
    />
  );
}

/** Shared small pill used for both the search-row `⌘K` hint and per-item shortcuts. */
function CommandPaletteKbd({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="command-palette-kbd"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded border border-black/5 bg-muted px-1.5 py-0.5 font-sans text-[11px] font-medium text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

/** The larger square key badges used in the footer's navigation legend. */
function CommandPaletteKeyBadge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="command-palette-key-badge"
      className={cn(
        "flex size-6 shrink-0 items-center justify-center rounded border border-input bg-background font-sans text-[11px] font-semibold text-muted-foreground shadow-[0_1px_1px_0_rgba(0,0,0,0.1)]",
        className,
      )}
      {...props}
    />
  );
}

function CommandPaletteFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="command-palette-footer"
      className={cn(
        "flex h-10 shrink-0 items-center justify-center gap-4 border-t border-border bg-muted/40 font-sans text-[11px] text-muted-foreground",
        className,
      )}
      {...props}
    >
      <span className="flex items-center gap-1.5">
        <CommandPaletteKeyBadge>↑</CommandPaletteKeyBadge>
        <CommandPaletteKeyBadge>↓</CommandPaletteKeyBadge>
        導覽
      </span>
      <span className="flex items-center gap-1.5">
        <CommandPaletteKeyBadge>↵</CommandPaletteKeyBadge>
        選取
      </span>
      <span className="flex items-center gap-1.5">
        <CommandPaletteKeyBadge>Esc</CommandPaletteKeyBadge>
        關閉
      </span>
    </div>
  );
}

export interface CommandPaletteItemData {
  /** Unique identifier within the palette; also used as the React key. */
  value: string;
  label: string;
  description?: string;
  icon?: React.ComponentType<{ className?: string }>;
  /** Rendered verbatim, e.g. "⌘K" or "⌘⇧D". */
  shortcut?: string;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface CommandPaletteGroupData {
  heading: string;
  items: CommandPaletteItemData[];
}

function normalize(value: string) {
  return value.trim().toLowerCase();
}

/**
 * Filters every group's items against `query` (matching label or
 * description), dropping any group that ends up with zero matches — mirrors
 * `combobox.tsx`'s `filterOptions`, generalized to grouped data.
 */
function filterGroups(groups: CommandPaletteGroupData[], query: string): CommandPaletteGroupData[] {
  const q = normalize(query);
  if (!q) return groups;
  return groups
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) => normalize(item.label).includes(q) || (item.description ? normalize(item.description).includes(q) : false),
      ),
    }))
    .filter((group) => group.items.length > 0);
}

export interface CommandPaletteContentProps
  extends Omit<React.ComponentProps<typeof DialogPrimitive.Content>, "children"> {
  groups: CommandPaletteGroupData[];
  placeholder?: string;
  /** Static hint badge shown at the right of the search row, e.g. "⌘K". Pass `null` to hide. */
  searchShortcut?: string | null;
  emptyMessage?: string;
  /** Portal mount node (defaults to `document.body`). */
  container?: HTMLElement | null;
  showFooter?: boolean;
  overlayClassName?: string;
  title?: string;
}

/**
 * The interactive palette surface: search input + filtered, grouped,
 * keyboard-navigable command list + footer nav legend. Filtering and
 * up/down/enter navigation are entirely self-contained — pass `groups` and
 * each item's own `onSelect`.
 */
function CommandPaletteContent({
  groups,
  placeholder = "輸入指令或搜尋…",
  searchShortcut = "⌘K",
  emptyMessage = "沒有找到符合的指令",
  container,
  showFooter = true,
  className,
  overlayClassName,
  title = "Command Palette",
  ...props
}: CommandPaletteContentProps) {
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const filteredGroups = React.useMemo(() => filterGroups(groups, query), [groups, query]);
  const flatItems = React.useMemo(() => filteredGroups.flatMap((group) => group.items), [filteredGroups]);

  function handleQueryChange(next: string) {
    setQuery(next);
    setActiveIndex(0);
  }

  function commit(item: CommandPaletteItemData) {
    if (item.disabled) return;
    item.onSelect?.();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, flatItems.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const item = flatItems[activeIndex];
      if (item) commit(item);
    }
  }

  let cursor = 0;

  return (
    <CommandPalettePortal container={container}>
      <CommandPaletteOverlay className={overlayClassName} />
      <DialogPrimitive.Content
        data-slot="command-palette-content"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          setQuery("");
          setActiveIndex(0);
          inputRef.current?.focus();
        }}
        className={cn(
          "fixed top-[15%] left-1/2 z-50 grid w-[calc(100%-2rem)] max-w-[600px] -translate-x-1/2 overflow-hidden rounded-xl border border-input bg-popover text-popover-foreground shadow-e2 duration-200 data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
          className,
        )}
        {...props}
      >
        <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
        <DialogPrimitive.Description className="sr-only">{placeholder}</DialogPrimitive.Description>

        <div data-slot="command-palette-search-row" className="flex h-14 shrink-0 items-center gap-3 px-4">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => handleQueryChange(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            aria-label={placeholder}
            data-slot="command-palette-input"
            className="h-full w-full flex-1 bg-transparent text-[15px] text-foreground outline-none placeholder:text-muted-foreground"
          />
          {searchShortcut ? <CommandPaletteKbd>{searchShortcut}</CommandPaletteKbd> : null}
        </div>

        <div className="border-t border-border" />

        <div data-slot="command-palette-list" role="listbox" className="max-h-80 overflow-y-auto py-1">
          {flatItems.length === 0 ? (
            <p data-slot="command-palette-empty" className="px-4 py-10 text-center text-sm text-muted-foreground">
              {emptyMessage}
            </p>
          ) : (
            filteredGroups.map((group) => (
              <div key={group.heading} data-slot="command-palette-group" role="group" aria-label={group.heading}>
                <p className="px-4 pt-3 pb-1 font-sans text-[10px] font-bold tracking-[0.5px] text-muted-foreground/70 uppercase">
                  {group.heading}
                </p>
                {group.items.map((item) => {
                  const flatIndex = cursor;
                  cursor += 1;
                  const active = flatIndex === activeIndex;
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.value}
                      role="option"
                      aria-selected={active}
                      aria-disabled={item.disabled}
                      data-slot="command-palette-item"
                      data-active={active ? "" : undefined}
                      data-disabled={item.disabled ? "" : undefined}
                      onMouseEnter={() => setActiveIndex(flatIndex)}
                      onClick={() => commit(item)}
                      className={cn(
                        "relative flex h-12 w-full cursor-pointer items-center gap-3 px-4 select-none",
                        active ? "bg-primary/[0.15]" : "hover:bg-accent/60",
                        item.disabled && "pointer-events-none opacity-50",
                      )}
                    >
                      {active ? <span className="absolute inset-y-0 left-0 w-[3px] bg-primary" aria-hidden="true" /> : null}
                      {Icon ? (
                        <span
                          className={cn(
                            "flex size-8 shrink-0 items-center justify-center rounded-md",
                            active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                          )}
                        >
                          <Icon className="size-4" aria-hidden="true" />
                        </span>
                      ) : null}
                      <span className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className={cn("truncate text-sm", active ? "font-bold text-primary" : "font-medium text-foreground")}>
                          {item.label}
                        </span>
                        {item.description ? (
                          <span className="truncate text-[10px] text-muted-foreground">{item.description}</span>
                        ) : null}
                      </span>
                      {item.shortcut ? <CommandPaletteKbd className={active ? "border-transparent bg-transparent" : undefined}>{item.shortcut}</CommandPaletteKbd> : null}
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </div>

        {showFooter ? <CommandPaletteFooter /> : null}
      </DialogPrimitive.Content>
    </CommandPalettePortal>
  );
}

export {
  CommandPalette,
  CommandPaletteTrigger,
  CommandPalettePortal,
  CommandPaletteOverlay,
  CommandPaletteContent,
  CommandPaletteKbd,
  CommandPaletteKeyBadge,
  CommandPaletteFooter,
};
