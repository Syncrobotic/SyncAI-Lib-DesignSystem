"use client";

import * as React from "react";
import { Search } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";
import { Spinner } from "./spinner";

/* ---------------------------------------------------------------------------
 * Command Palette — the system's global, keyboard-first launcher.
 * Library 622:189: Command Palette 2469:864 (Standard / Search / Scrollable ×
 * light / dark) and Command / Item 2468:208.
 *
 * 這一版對齊 2026-11 重畫過的元件庫。原本是照網站檔 554:7970 做的，差別不只是
 * 顏色：
 *
 *  - 一列不再是固定 48 高，而是 px-12/py-10 由內容撐開；圖示也不再裝在一個 32
 *    的方塊底裡，裸著放。
 *  - 說明文字從「每一列都有」改成「只有被選到的那一列有」。
 *  - 被選到的那一列不再是一片淡底加左緣色條，而是「透鏡」：亮色是浮起來的白
 *    卡，深色是品牌漸層加背景模糊。檔案說它跟 Select 的選取項是同一種材質（
 *    Select 目前還是單色淡底，兩邊還沒合流）。
 *  - 那一列的快捷鍵換成「↵ 開啟」—— 它回答的是「現在按 Enter 會發生什麼」。
 *  - 搜尋時，標題裡命中的字用品牌色標起來。
 *  - 頁尾從置中的三段按鍵圖例，換成左邊一個數量、右邊「↑ ↓ 移動」。
 *
 * The surface is 600 wide and built from three bands divided by the same
 * hairline: a 60-tall search row, the grouped list, and the footer.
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

/** 2468:146 / 2468:148 — the one key chip in the set. The search row's Esc, a
 *  highlighted row's ↵ and the footer's ↑↓ are all this. */
function CommandPaletteKbd({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="command-palette-kbd"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-xs border border-(--cmd-kbd-border) bg-(--cmd-kbd-bg) px-[5px] py-px",
        "font-sans text-[11px]/[14px] font-medium whitespace-nowrap text-(--cmd-kbd-fg)",
        className,
      )}
      {...props}
    />
  );
}

/**
 * @deprecated 舊版的頁尾有兩種按鍵樣式（列上的小籌碼與頁尾的方形徽章）；
 * 2468:146 之後只剩一種。這個名字留著只是為了不讓已經裝過的人壞掉，它就是
 * `CommandPaletteKbd`。
 */
const CommandPaletteKeyBadge = CommandPaletteKbd;

export interface CommandPaletteFooterProps extends React.ComponentProps<"div"> {
  /** 左邊那行字。預設是「N 個指令」，搜尋中則是「N 個結果」。 */
  count?: number;
  searching?: boolean;
}

/** 2469:277 — 左邊是數量，右邊是 ↑ ↓ 移動。舊版那條置中的三段式圖例沒有了。 */
function CommandPaletteFooter({ count, searching, className, children, ...props }: CommandPaletteFooterProps) {
  return (
    <div
      data-slot="command-palette-footer"
      className={cn(
        "flex shrink-0 items-center gap-1.5 border-t border-(--cmd-divider) bg-(--cmd-footer-bg) py-2.5 pr-4 pl-5",
        "font-sans text-[12px]/[16px] text-(--cmd-footer-fg)",
        className,
      )}
      {...props}
    >
      <span className="min-w-0 flex-1 truncate">
        {children ?? (typeof count === "number" ? `${count} 個${searching ? "結果" : "指令"}` : null)}
      </span>
      <CommandPaletteKbd>↑</CommandPaletteKbd>
      <CommandPaletteKbd>↓</CommandPaletteKbd>
      移動
    </div>
  );
}

/**
 * 把標題裡比對到的那幾個字挑出來，交給呼叫端上色。
 *
 * 比對用的是 `normalize`，跟篩選同一套，所以「畫面上被標起來的」跟「讓這一列留
 * 下來的」永遠是同一段字 —— 兩邊各寫一套比對的話，大小寫或空白一不一致就會出現
 * 「明明命中了卻沒標記」。
 *
 * 只標第一個出現的位置。一個標題裡同一個詞出現兩次的情況很少，而全部標起來會讓
 * 整列看起來像被螢光筆塗過。
 */
function splitMatch(label: string, query: string) {
  const q = normalize(query);
  if (!q) return null;
  const at = normalize(label).indexOf(q);
  if (at < 0) return null;
  return {
    before: label.slice(0, at),
    match: label.slice(at, at + q.length),
    after: label.slice(at + q.length),
  };
}

/**
 * 標題。搜尋時把命中的那一段換成品牌色。
 *
 * 被選到的那一列不標記 —— 它整行已經是品牌色了，再標一段只會讓同一行出現兩種
 * 份量的同一個顏色。
 */
function renderLabel(label: string, query: string, active: boolean) {
  const parts = active ? null : splitMatch(label, query);
  if (!parts) return label;
  return (
    <>
      {parts.before}
      <span className="font-medium text-(--cmd-match)">{parts.match}</span>
      {parts.after}
    </>
  );
}

export interface CommandPaletteItemData {
  /** Unique identifier within the palette; also used as the React key. */
  value: string;
  label: string;
  description?: string;
  icon?: React.ComponentType<{ className?: string }>;
  /** Drawn where the icon goes, for a mark that is not an icon (a logo, a letter tile). */
  leading?: React.ReactNode;
  /** Rendered verbatim, e.g. "⌘K" or "⌘⇧D". */
  shortcut?: string;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface CommandPaletteGroupData {
  /** Leave empty for a group of actions that needs no heading. */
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
  /** 一打開就帶著的查詢字。給「搜尋結果」那一型用 —— 它跟預設型態的差別就是
   *  搜尋列裡有字，所以沒有這個就示範不出來。之後使用者照樣可以改。 */
  defaultQuery?: string;
  /** Called after an item runs, e.g. to close the dialog around the surface. */
  onRun?: (item: CommandPaletteItemData) => void;
  /** 被選到那一列尾端、↵ 旁邊的動詞。2468:181 寫的是「開啟」。 */
  openLabel?: React.ReactNode;
  /** The query, held by the caller. With it the surface filters nothing: `groups` are shown as given. */
  query?: string;
  onQueryChange?: (query: string) => void;
  /** A search is under way elsewhere: a spinner takes the shortcut's place. */
  loading?: boolean;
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
  defaultQuery = "",
  onRun,
  openLabel = "開啟",
  query: controlledQuery,
  onQueryChange,
  loading = false,
  className,
  ...props
}: CommandPaletteSurfaceProps) {
  const [innerQuery, setQuery] = React.useState(defaultQuery);
  const controlled = controlledQuery !== undefined;
  const query = controlled ? controlledQuery : innerQuery;
  const [activeIndex, setActiveIndex] = React.useState(() => {
    if (!defaultActiveValue) return 0;
    const index = groups.flatMap((group) => group.items).findIndex((item) => item.value === defaultActiveValue);
    return index < 0 ? 0 : index;
  });
  const inputRef = React.useRef<HTMLInputElement>(null);

  const filteredGroups = React.useMemo(
    () => (controlled ? groups : filterGroups(groups, query)),
    [controlled, groups, query],
  );
  const flatItems = React.useMemo(() => filteredGroups.flatMap((group) => group.items), [filteredGroups]);

  function handleQueryChange(next: string) {
    setQuery(next);
    onQueryChange?.(next);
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
        "flex w-full max-w-[600px] flex-col overflow-hidden rounded-lg border border-(--cmd-border) bg-(--cmd-surface) shadow-[var(--cmd-shadow)]",
        className,
      )}
      {...props}
    >
      {/* 2469:151 — 60 tall, a 20 glyph, the query at 17, and the Esc chip. */}
      <div data-slot="command-palette-search-row" className="flex h-15 shrink-0 items-center gap-3 pr-4 pl-5">
        <Search className="size-5 shrink-0 text-(--cmd-placeholder)" aria-hidden="true" />
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => handleQueryChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label={placeholder}
          data-slot="command-palette-input"
          className="h-full min-w-0 flex-1 bg-transparent font-sans text-[17px]/[24px] text-(--cmd-title) outline-none placeholder:text-(--cmd-placeholder)"
        />
        {loading ? (
          <Spinner size="sm" tone="muted" />
        ) : searchShortcut ? (
          <CommandPaletteKbd>{searchShortcut}</CommandPaletteKbd>
        ) : null}
      </div>

      <div className="border-t border-(--cmd-divider)" />

      {/* The fade is a sibling of the scroller rather than inside it, so it
          stays pinned to the bottom edge instead of scrolling away with the
          content it is covering. */}
      <div className="relative min-h-0 flex-1">
        <div
          data-slot="command-palette-list"
          // 沒有結果時這裡不是 listbox。一個 listbox 只能裝 option，而「什麼都
          // 搜不到」是一句話不是一個選項 —— 掛著空的 listbox 角色，輔助技術讀到
          // 的是一份壞掉的清單。
          role={flatItems.length === 0 ? undefined : "listbox"}
          aria-label={flatItems.length === 0 ? undefined : placeholder}
          className="h-full overflow-y-auto p-2"
          style={listMaxHeight ? { maxHeight: listMaxHeight } : undefined}
        >
          {flatItems.length === 0 ? (
            // status：搜不到是打字之後才發生的事，要主動念出來，不然使用者只會
            // 覺得畫面沒反應。
            <p
              data-slot="command-palette-empty"
              role="status"
              className="px-4 py-10 text-center font-sans text-sm text-(--cmd-desc)"
            >
              {emptyMessage}
            </p>
          ) : (
            filteredGroups.map((group, groupIndex) => (
              <div
                key={group.heading || groupIndex}
                data-slot="command-palette-group"
                role="group"
                aria-label={group.heading || undefined}
              >
                {/* 2468:151 — 12/medium, 10 above and 6 below. 舊版是 10 的粗體
                    全大寫；新版把它降回一般的小標，因為全大寫的中文不會變大寫，
                    只會少掉字母大小寫原本給的那點層次。 */}
                {group.heading ? (
                  <p className="px-3 pt-2.5 pb-1.5 font-sans text-[12px]/[16px] font-medium text-(--cmd-heading)">
                    {group.heading}
                  </p>
                ) : null}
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
                        "flex w-full cursor-pointer items-center gap-3 rounded-sm px-3 py-2.5 select-none",
                        // No separate hover: the pointer moves the highlight,
                        // so a hovered row *is* the current row. A hover wash
                        // underneath it could never be seen.
                        //
                        // 2468:169 / 2468:195 —「透鏡」。亮色是一塊浮起來的白
                        // 卡，深色是品牌色的漸層加背景模糊；底色與底圖分成兩個
                        // 屬性，每個模式只用得到其中一個。
                        active && [
                          "border border-(--cmd-active-border) bg-(--cmd-active-bg)",
                          "bg-[image:var(--cmd-active-img)] shadow-[var(--cmd-active-shadow)]",
                          "backdrop-blur-[var(--cmd-active-blur)]",
                        ],
                        // 沒被選到的那一列不畫框，但要留一條同寬的透明邊 ——
                        // 不留的話，highlight 在列與列之間移動時每一列會各長高
                        // 兩個像素，整張清單跟著抖。
                        !active && "border border-transparent",
                        item.disabled && "pointer-events-none opacity-50",
                      )}
                    >
                      {item.leading ?? null}
                      {Icon ? (
                        <Icon
                          className={cn(
                            "size-5 shrink-0",
                            active ? "text-(--cmd-active-title)" : "text-(--cmd-desc)",
                          )}
                          aria-hidden="true"
                        />
                      ) : null}
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5 text-left">
                        <span
                          className={cn(
                            "truncate font-sans text-[14px]/[20px]",
                            active ? "font-medium text-(--cmd-active-title)" : "text-(--cmd-title)",
                          )}
                        >
                          {renderLabel(item.label, query, active)}
                        </span>
                        {/* 說明只在被選到時出現。整張清單都掛著一行小字時，眼睛
                            得逐列讀過去才找得到目標；只有當下那一列展開，清單就
                            回到一欄可以用掃的標題。 */}
                        {active && item.description ? (
                          <span className="truncate font-sans text-[12px]/[16px] text-(--cmd-active-desc)">
                            {item.description}
                          </span>
                        ) : null}
                      </span>
                      {active ? (
                        // 2468:178 — 被選到的那一列把快捷鍵換成「怎麼執行它」。
                        <span className="flex shrink-0 items-center gap-1.5 font-sans text-[12px]/[16px] text-(--cmd-active-desc)">
                          <CommandPaletteKbd>↵</CommandPaletteKbd>
                          {openLabel}
                        </span>
                      ) : item.shortcut ? (
                        // 其餘的列：快捷鍵是純文字，不是籌碼。一整欄的籌碼比一整
                        // 欄的字更搶眼，而這一欄只是附註。
                        <span className="shrink-0 font-sans text-[12px]/[16px] whitespace-nowrap text-(--cmd-shortcut)">
                          {item.shortcut}
                        </span>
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

      {showFooter ? <CommandPaletteFooter count={flatItems.length} searching={query.length > 0} /> : null}
    </div>
  );
}

export interface CommandPaletteContentProps
  extends Omit<React.ComponentProps<typeof DialogPrimitive.Content>, "children">,
    Pick<
      CommandPaletteSurfaceProps,
      | "groups"
      | "placeholder"
      | "searchShortcut"
      | "emptyMessage"
      | "showFooter"
      | "listMaxHeight"
      | "defaultActiveValue"
      | "defaultQuery"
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
  defaultQuery,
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
          defaultQuery={defaultQuery}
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
