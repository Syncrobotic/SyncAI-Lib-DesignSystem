"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Notification Center — library 640:2840。Standard Feed 在 640:3524（亮）/
 * 640:3563（暗），卡片的狀態矩陣在 664:184（Mode × Status × State，共十六格）。
 *
 * 一張 380 寬的面板：頁首是標題加未讀數，中間一疊卡，頁尾一條「看全部」。檔案畫
 * 了兩個版本 —— Ungrouped 就是這樣，Grouped 在頁首底下多一排篩選膠囊。
 *
 * 兩個決定值得先知道：
 *
 * 一、未讀與已讀的差別是**整張卡的底色**，不是角落一個小圓點。掃一疊通知時，眼
 * 睛不必去找那個點在哪；而且底色在縮圖、低對比螢幕、色盲的情況下都還在。
 *
 * 二、hover 與 active 是同一層品牌色往上加濃度（10% → 18%），疊在卡**自己的**底
 * 色上，所以未讀與已讀共用同一條規則，不必各寫一組。深色下疊的是白色 —— 深色上
 * 的反饋只能加光。
 *
 * 這個元件只管呈現。哪些是未讀、按了「全部標為已讀」之後要怎麼辦，都是呼叫端的
 * 事 —— 那些答案跟後端綁在一起，寫進元件只會讓它多一組永遠對不準的假設。
 * ------------------------------------------------------------------------- */

function NotificationCenter({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      data-slot="notification-center"
      className={cn(
        "flex w-[380px] max-w-full flex-col overflow-hidden rounded-[var(--nc-radius)] bg-(--nc-surface) shadow-[var(--nc-shadow)]",
        className,
      )}
      {...props}
    />
  );
}

/* ----------------------------------- 頁首 ----------------------------------- */

function NotificationCenterHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="notification-center-header"
      className={cn("flex shrink-0 items-center justify-between gap-3 p-5", className)}
      {...props}
    />
  );
}

function NotificationCenterTitle({ className, ...props }: React.ComponentProps<"h2">) {
  return (
    <h2
      data-slot="notification-center-title"
      className={cn("font-sans text-[18px] font-bold text-(--nc-title-fg)", className)}
      {...props}
    />
  );
}

export interface NotificationCountProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** 未讀數。0 的時候整顆不畫 —— 一個寫著 0 的紅點比沒有紅點更吵。 */
  count: number;
  /** 超過這個數就顯示為 `{max}+`。預設 99。 */
  max?: number;
}

/** 640:3528 —— 標題旁邊那顆紅圓章。 */
function NotificationCount({ count, max = 99, className, ...props }: NotificationCountProps) {
  if (count <= 0) return null;
  return (
    <span
      data-slot="notification-count"
      className={cn(
        "inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-(--nc-count-bg) px-2",
        "font-sans text-[10px] font-bold text-(--nc-count-fg)",
        className,
      )}
      {...props}
    >
      {count > max ? `${max}+` : count}
    </span>
  );
}

/** 640:3531 —— 頁首右邊那顆沒有底的按鈕，通常是「全部標為已讀」。 */
function NotificationCenterAction({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="notification-center-action"
      className={cn(
        "inline-flex shrink-0 items-center rounded-xs px-2.5 py-1.5 font-sans text-[12px] font-bold capitalize",
        "text-(--nc-action-fg) transition-colors duration-150 ease-out outline-none",
        "hover:bg-(--nc-action-hover-bg) focus-visible:bg-(--nc-action-hover-bg)",
        "unavailable:cursor-not-allowed unavailable:text-(--text-disabled) unavailable:hover:bg-transparent",
        className,
      )}
      {...props}
    />
  );
}

/* ----------------------------------- 篩選 ----------------------------------- */

/** 640:3612 —— Grouped 那一版在頁首底下多的這一排。 */
function NotificationFilters({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="notification-filters"
      role="tablist"
      className={cn("flex shrink-0 items-center gap-2 px-4 pb-4", className)}
      {...props}
    />
  );
}

export interface NotificationFilterProps extends React.ComponentProps<"button"> {
  active?: boolean;
}

function NotificationFilter({ active = false, className, ...props }: NotificationFilterProps) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      data-slot="notification-filter"
      data-active={active || undefined}
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-3 py-1.5 font-sans text-[13px] font-medium",
        "transition-colors duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
        active
          ? "bg-(--nc-filter-active-bg) text-(--nc-filter-active-fg)"
          : "text-(--nc-filter-fg) hover:bg-(--nc-action-hover-bg)",
        className,
      )}
      {...props}
    />
  );
}

/* ----------------------------------- 清單 ----------------------------------- */

function NotificationList({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="notification-list"
      // 這一疊會捲動，而不帶動作的通知卡片沒有任何可聚焦的東西 —— 只用鍵盤的人
      // 捲不到下面那些。清單自己收一個 tab 停點，捲動就回來了。
      tabIndex={0}
      className={cn("flex min-h-0 flex-1 list-none flex-col gap-3 overflow-y-auto px-4 pb-5", className)}
      {...props}
    />
  );
}

export interface NotificationCardProps extends Omit<React.ComponentProps<"li">, "onClick"> {
  /** 未讀的卡帶一層品牌色的薄底；已讀退回面板色。 */
  status?: "unread" | "read";
  /** 加上滑過與按下的反應。有 `onClick` 時也讓它變成鍵盤操作得到的控制項。 */
  interactive?: boolean;
  onClick?: React.MouseEventHandler<HTMLLIElement>;
}

/** 664:184 —— 一張卡。狀態矩陣是 Mode × Status × State。 */
function NotificationCard({
  status = "unread",
  interactive = false,
  onClick,
  onKeyDown,
  className,
  ...props
}: NotificationCardProps) {
  const actionable = interactive && Boolean(onClick);

  return (
    <li
      data-slot="notification-card"
      data-status={status}
      data-interactive={interactive || undefined}
      role={actionable ? "button" : undefined}
      tabIndex={actionable ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!actionable || event.defaultPrevented) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onClick?.(event as unknown as React.MouseEvent<HTMLLIElement>);
        }
      }}
      className={cn(
        "flex shrink-0 flex-col gap-2 rounded-sm border p-4 outline-none",
        status === "unread"
          ? "border-(--nc-card-unread-border) bg-(--nc-card-unread-bg)"
          : "border-(--nc-card-read-border) bg-(--nc-card-read-bg)",
        // hover 與 active 疊的是同一層色，只是濃度不同，而且疊在卡自己的底色上
        // —— 所以未讀與已讀共用這一條，不必各寫一組。transparent 的那層在預設
        // 狀態下等於不存在。
        interactive && [
          "cursor-pointer [--nc-x-wash:transparent]",
          "bg-[image:linear-gradient(var(--nc-x-wash),var(--nc-x-wash))]",
          "transition-[background-color,border-color,box-shadow] duration-150 ease-out",
          "hover:not-active:[--nc-x-wash:var(--nc-card-hover-wash)]",
          "active:[--nc-x-wash:var(--nc-card-active-wash)]",
          "focus-visible:border-(--nc-card-focus-border) focus-visible:shadow-[var(--nc-card-focus-shadow)]",
        ],
        className,
      )}
      {...props}
    />
  );
}

/** 標題與 NEW 標記同一列。 */
function NotificationCardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="notification-card-header"
      className={cn("flex items-center justify-between gap-2", className)}
      {...props}
    />
  );
}

function NotificationCardTitle({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="notification-card-title"
      className={cn("truncate font-sans text-[14px]/[20px] font-bold text-(--nc-card-fg)", className)}
      {...props}
    />
  );
}

/** 640:3537 —— 未讀那張卡右上角的綠色標記。 */
function NotificationNew({ className, children = "NEW", ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="notification-new"
      className={cn(
        "inline-flex h-5 shrink-0 items-center justify-center rounded-sm bg-(--nc-new-bg) px-2",
        "font-sans text-[10px] font-bold text-(--nc-new-fg) uppercase",
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export interface NotificationCardDescriptionProps extends React.ComponentProps<"p"> {
  /** 已讀的說明再淡一階。 */
  muted?: boolean;
}

function NotificationCardDescription({ muted = false, className, ...props }: NotificationCardDescriptionProps) {
  return (
    <p
      data-slot="notification-card-description"
      className={cn(
        "font-sans text-[13px]/[18px]",
        muted ? "text-(--nc-card-read-desc-fg)" : "text-(--nc-card-desc-fg)",
        className,
      )}
      {...props}
    />
  );
}

function NotificationCardTime({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="notification-card-time"
      className={cn("font-sans text-[11px]/[14px] text-(--nc-card-time-fg)", className)}
      {...props}
    />
  );
}

/* ----------------------------------- 頁尾 ----------------------------------- */

/** 640:3559 —— 一條分隔線加一個置中的連結。 */
function NotificationCenterFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="notification-center-footer"
      className={cn(
        "flex shrink-0 items-center justify-center border-t border-(--nc-divider) p-4",
        "font-sans text-[13px] font-semibold text-(--nc-footer-fg)",
        "[&_a]:outline-none [&_a:focus-visible]:underline [&_a:hover]:underline",
        className,
      )}
      {...props}
    />
  );
}

export {
  NotificationCenter,
  NotificationCenterHeader,
  NotificationCenterTitle,
  NotificationCount,
  NotificationCenterAction,
  NotificationFilters,
  NotificationFilter,
  NotificationList,
  NotificationCard,
  NotificationCardHeader,
  NotificationCardTitle,
  NotificationNew,
  NotificationCardDescription,
  NotificationCardTime,
  NotificationCenterFooter,
};
