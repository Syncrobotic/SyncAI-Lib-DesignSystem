"use client";

import * as React from "react";
import { Search } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Command Palette — the system's global, keyboard-first launcher.
 * Website 554:7970: 01 Standard (870:12350 light / 870:12459 dark) and
 * 02 Scrollable (870:12568 / 870:12938).
 *
 * The surface is 600 wide and built from three bands divided by the same
 * hairline: a 56-tall search row, the grouped list, and a 40-tall footer of
 * key hints. A row is 48 tall — a 32 tile holding a 16 glyph, a title over a
 * description, and a shortcut chip — and the row the keyboard is on takes a
 * brand wash, a stripe down its left edge, a filled tile and brand text.
 *
 * `CommandPaletteSurface` is that surface on its own. `CommandPaletteContent`
 * mounts it in a Radix Dialog for the real thing (focus trap, scroll lock,
 * portal); a page that wants to show a palette sitting open — inside a themed
 * panel, say, where a portal would escape the scope — renders the surface
 * directly rather than rebuilding it.
 *
 * Filtering reuses combobox.tsx's normalize/includes substring match, applied
 * across `{ heading, items[] }` groups, with a group dropping out entirely
 * once none of its items match.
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
        "fixed inset-0 z-50 bg-(--scrim) backdrop-blur-[6px] data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
        className,
      )}
      {...props}
    />
  );
}

/** 870:12354 — the chip on the search row and on every row that has a shortcut. */
function CommandPaletteKbd({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="command-palette-kbd"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-[4px] border border-(--cmd-kbd-border) bg-(--cmd-kbd-bg) px-1.5 py-0.5",
        "font-sans text-[11px] font-medium whitespace-nowrap text-(--cmd-kbd-fg)",
        className,
      )}
      {...props}
    />
  );
}

/** 870:12423 — the square key badges in the footer's legend. */
function CommandPaletteKeyBadge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="command-palette-key-badge"
      className={cn(
        "flex size-6 shrink-0 items-center justify-center rounded-[4px] border border-(--cmd-key-border) bg-(--cmd-key-bg)",
        "font-sans text-[11px] font-semibold text-(--cmd-key-fg) shadow-[var(--cmd-key-shadow)]",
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
        "flex h-10 shrink-0 items-center justify-center gap-4 border-t border-(--cmd-border) bg-(--cmd-footer-bg)",
        "font-sans text-[11px] text-(--cmd-footer-fg)",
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

export interface CommandPaletteSurfaceProps extends Omit<React.ComponentProps<"div">, "onSelect"> {
  groups: CommandPaletteGroupData[];
  placeholder?: string;
  /** Static hint chip at the right of the search row. Pass `null` to hide. */
  searchShortcut?: string | null;
  emptyMessage?: string;
  showFooter?: boolean;
  /** Caps the list and lets it scroll — 320 is what 870:12575 draws. */
  listMaxHeight?: number;
  /** Row highlighted before the keyboard has moved. Defaults to the first. */
  defaultActiveValue?: string;
  /** Called after an item runs, e.g. to close the dialog around the surface. */
  onRun?: (item: CommandPaletteItemData) => void;
}

/**
 * The palette itself: search row, filtered and grouped list, footer legend.
 * Typing filters, ↑/↓ move the highlight and Enter runs it; the pointer moves
 * the highlight too, so hover and keyboard never disagree about which row is
 * current.
 */
function CommandPaletteSurface({
  groups,
  placeholder = "輸入指令或搜尋…",
  searchShortcut = "⌘K",
  emptyMessage = "沒有找到符合的指令",
  showFooter = true,
  listMaxHeight,
  defaultActiveValue,
  onRun,
  className,
  ...props
}: CommandPaletteSurfaceProps) {
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(() => {
    if (!defaultActiveValue) return 0;
    const index = groups.flatMap((group) => group.items).findIndex((item) => item.value === defaultActiveValue);
    return index < 0 ? 0 : index;
  });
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
    onRun?.(item);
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
    <div
      data-slot="command-palette-surface"
      className={cn(
        "flex w-full max-w-[600px] flex-col overflow-hidden rounded-xl border border-(--cmd-border) bg-(--cmd-surface) shadow-e2",
        className,
      )}
      {...props}
    >
      {/* 870:12351 — 56 tall, a 16 glyph, the query, and the ⌘K chip. */}
      <div data-slot="command-palette-search-row" className="flex h-14 shrink-0 items-center gap-2 px-4">
        <Search className="size-4 shrink-0 text-(--cmd-placeholder)" aria-hidden="true" />
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => handleQueryChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label={placeholder}
          data-slot="command-palette-input"
          className="h-full min-w-0 flex-1 bg-transparent font-sans text-[16px] text-(--cmd-title) outline-none placeholder:text-(--cmd-placeholder)"
        />
        {searchShortcut ? <CommandPaletteKbd>{searchShortcut}</CommandPaletteKbd> : null}
      </div>

      <div className="border-t border-(--cmd-border)" />

      {/* The fade is a sibling of the scroller rather than inside it, so it
          stays pinned to the bottom edge instead of scrolling away with the
          content it is covering. */}
      <div className="relative min-h-0 flex-1">
        <div
          data-slot="command-palette-list"
          role="listbox"
          aria-label={placeholder}
          className="h-full overflow-y-auto"
          style={listMaxHeight ? { maxHeight: listMaxHeight } : undefined}
        >
          {flatItems.length === 0 ? (
            <p data-slot="command-palette-empty" className="px-4 py-10 text-center font-sans text-sm text-(--cmd-desc)">
              {emptyMessage}
            </p>
          ) : (
            filteredGroups.map((group) => (
              <div key={group.heading} data-slot="command-palette-group" role="group" aria-label={group.heading}>
                {/* 870:12357 — 10/bold/uppercase, 12 above and 4 below. */}
                <p className="pt-3 pb-1 pl-4 font-sans text-[10px] font-bold text-(--cmd-heading) uppercase">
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
                        // No separate hover: the pointer moves the highlight,
                        // so a hovered row *is* the current row. A hover wash
                        // underneath it could never be seen.
                        active && "bg-(--cmd-row-active-bg)",
                        item.disabled && "pointer-events-none opacity-50",
                      )}
                    >
                      {active ? (
                        <span className="absolute inset-y-0 left-0 w-[3px] bg-(--cmd-stripe)" aria-hidden="true" />
                      ) : null}
                      {Icon ? (
                        <span
                          className={cn(
                            "flex size-8 shrink-0 items-center justify-center rounded-[6px]",
                            active
                              ? "bg-(--cmd-active-tile-bg) text-(--cmd-active-tile-fg)"
                              : "bg-(--cmd-tile-bg) text-(--cmd-tile-fg)",
                          )}
                        >
                          <Icon className="size-4" aria-hidden="true" />
                        </span>
                      ) : null}
                      <span className="flex min-w-0 flex-1 flex-col gap-1 text-left">
                        <span
                          className={cn(
                            "truncate font-sans text-[14px]",
                            active ? "font-bold text-(--cmd-active-title)" : "font-medium text-(--cmd-title)",
                          )}
                        >
                          {item.label}
                        </span>
                        {item.description ? (
                          <span
                            className={cn(
                              "truncate font-sans text-[12px]",
                              active ? "text-(--cmd-active-desc)" : "text-(--cmd-desc)",
                            )}
                          >
                            {item.description}
                          </span>
                        ) : null}
                      </span>
                      {item.shortcut ? (
                        // The highlighted row drops the chip's own edge: the
                        // wash behind it is doing that job already.
                        <CommandPaletteKbd className={active ? "border-transparent" : undefined}>
                          {item.shortcut}
                        </CommandPaletteKbd>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </div>
        {listMaxHeight ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-2 bg-[image:var(--cmd-fade)]"
          />
        ) : null}
      </div>

      {showFooter ? <CommandPaletteFooter /> : null}
    </div>
  );
}

export interface CommandPaletteContentProps
  extends Omit<React.ComponentProps<typeof DialogPrimitive.Content>, "children">,
    Pick<
      CommandPaletteSurfaceProps,
      "groups" | "placeholder" | "searchShortcut" | "emptyMessage" | "showFooter" | "listMaxHeight" | "defaultActiveValue"
    > {
  /** Portal mount node (defaults to `document.body`). */
  container?: HTMLElement | null;
  overlayClassName?: string;
  title?: string;
}

/** The palette in a dialog: overlay, focus trap, scroll lock. */
function CommandPaletteContent({
  groups,
  placeholder = "輸入指令或搜尋…",
  searchShortcut = "⌘K",
  emptyMessage = "沒有找到符合的指令",
  showFooter = true,
  listMaxHeight = 320,
  defaultActiveValue,
  container,
  className,
  overlayClassName,
  title = "Command Palette",
  ...props
}: CommandPaletteContentProps) {
  return (
    <CommandPalettePortal container={container}>
      <CommandPaletteOverlay className={overlayClassName} />
      <DialogPrimitive.Content
        data-slot="command-palette-content"
        className={cn(
          "fixed top-[15%] left-1/2 z-50 w-[calc(100%-2rem)] max-w-[600px] -translate-x-1/2 duration-200",
          "data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
          className,
        )}
        {...props}
      >
        <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
        <DialogPrimitive.Description className="sr-only">{placeholder}</DialogPrimitive.Description>
        <CommandPaletteSurface
          groups={groups}
          placeholder={placeholder}
          searchShortcut={searchShortcut}
          emptyMessage={emptyMessage}
          showFooter={showFooter}
          listMaxHeight={listMaxHeight}
          defaultActiveValue={defaultActiveValue}
          className="max-w-none"
        />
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
  CommandPaletteSurface,
  CommandPaletteKbd,
  CommandPaletteKeyBadge,
  CommandPaletteFooter,
};
