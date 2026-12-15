"use client";

import * as React from "react";
import { CalendarDays, CircleAlert } from "lucide-react";
import { Popover as PopoverPrimitive } from "radix-ui";
import type { DateRange } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Calendar } from "@/registry/syncai/ui/calendar";

export type { DateRange };

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function formatISODate(date?: Date) {
  if (!date) return "";
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const popoverContentClass =
  "z-50 w-fit outline-none data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2";

// SyncAI Component Library › DateTime Pickers › field
// Figma — library 75:1105, website page 143:3314. Shares the Combobox field's
// construction but not its values, so it carries its own --dtp-* tokens rather
// than reusing --cbx-*.
export const dateTimeFieldClass =
  "flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-sm border px-4 " +
  "text-[length:var(--dtp-size)]/[20px] tracking-[var(--dtp-tracking)] outline-none " +
  "transition-[color,box-shadow,border-color] duration-200 ease-out " +
  "border-[color:var(--dtp-border)] bg-[image:var(--dtp-bg)] backdrop-blur-[var(--dtp-blur)] " +
  "text-[color:var(--dtp-fg)] [text-shadow:var(--dtp-text-shadow)] " +
  "not-disabled:shadow-[var(--dtp-shadow),var(--dtp-inset)] " +
  // Hover (76:4042) is Input's hover to the value — brand border, a soft brand
  // glow — so it reads Input's tokens rather than copying them.
  "not-disabled:not-aria-invalid:hover:border-[color:var(--in-hover-border)] " +
  "not-disabled:not-aria-invalid:hover:shadow-[var(--in-hover-shadow),var(--dtp-inset)] " +
  // Error (76:4045 / 76:4050): its own border and glow, not Input's 2px rule.
  "aria-invalid:border-[color:var(--dtp-error-border)] aria-invalid:text-[color:var(--semantic-error)] " +
  "not-disabled:aria-invalid:shadow-[var(--dtp-error-shadow)] " +
  "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 " +
  "unavailable:cursor-not-allowed unavailable:border-transparent " +
  "unavailable:bg-[image:none] unavailable:bg-(--fill-disabled) unavailable:text-(--text-disabled) unavailable:shadow-none";

/** The field's trailing icons: the error glyph joins the calendar, 12px apart. */
function FieldIcons({ invalid }: { invalid: boolean }) {
  return (
    <span className="flex shrink-0 items-center gap-3">
      {invalid ? <CircleAlert className="size-5 text-(--semantic-error)" aria-hidden="true" /> : null}
      {/* Pinned to the field's own colour: the error state turns the text red, the calendar stays grey. */}
      <CalendarDays className="size-5 shrink-0 text-[color:var(--dtp-fg)] opacity-[var(--dtp-icon-opacity)]" aria-hidden="true" />
    </span>
  );
}

function isInvalid(value: React.AriaAttributes["aria-invalid"]) {
  return value === true || value === "true";
}

/* --------------------------------------- DatePicker --------------------------------------- */

export interface DatePickerProps extends Omit<React.ComponentProps<"button">, "value" | "defaultValue" | "onChange"> {
  value?: Date;
  defaultValue?: Date;
  onChange?: (date: Date | undefined) => void;
  placeholder?: string;
  /** Controlled popover open state. */
  open?: boolean;
  /** Uncontrolled initial popover open state. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Passed through to the popover: set false to keep it on `side` even when
   *  that overflows the viewport. Useful when the surrounding layout reserves
   *  the popover's space and a flip would leave that reservation empty. */
  avoidCollisions?: boolean;
  /** Portal mount node for the popover content (defaults to `document.body`). */
  container?: HTMLElement | null;
}

function DatePicker({
  value,
  defaultValue,
  onChange,
  placeholder = "Select date...",
  disabled,
  className,
  open,
  defaultOpen = false,
  onOpenChange,
  avoidCollisions,
  container,
  ...props
}: DatePickerProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isOpen = open ?? uncontrolledOpen;

  // A showcase can render a picker already open. Radix focuses content on
  // mount, so several open at once would fight over focus and yank the page to
  // whichever mounted last — suppress it for that first paint only, leaving
  // user-initiated opens to focus normally.
  const openedOnMountRef = React.useRef(isOpen);
  function handleOpenAutoFocus(event: Event) {
    if (!openedOnMountRef.current) return;
    openedOnMountRef.current = false;
    event.preventDefault();
  }
  const [internal, setInternal] = React.useState<Date | undefined>(defaultValue);
  const selected = value ?? internal;

  function handleOpenChange(next: boolean) {
    setUncontrolledOpen(next);
    onOpenChange?.(next);
  }

  function handleSelect(date: Date | undefined) {
    setInternal(date);
    onChange?.(date);
    handleOpenChange(false);
  }

  return (
    <PopoverPrimitive.Root open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverPrimitive.Trigger asChild>
        <button
          type="button"
          data-slot="date-picker-trigger"
          disabled={disabled}
          className={cn(dateTimeFieldClass, className)}
          {...props}
        >
          <span className={cn("truncate", !selected && "opacity-60")}>
            {selected ? formatISODate(selected) : placeholder}
          </span>
          <FieldIcons invalid={isInvalid(props["aria-invalid"])} />
        </button>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal container={container}>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={8}
          avoidCollisions={avoidCollisions}
          onOpenAutoFocus={handleOpenAutoFocus}
          // Radix 把面板渲染成 role="dialog"，而 dialog 一定要有名字。面板裡是
          // 一張日曆，沒有任何標題可以指，所以名字由這裡給。
          aria-label="選擇日期"
          className={popoverContentClass}
        >
          <div className="rounded-lg border border-[color:var(--cal-border)] bg-[color:var(--cal-bg)] p-5 shadow-[var(--cal-shadow)] backdrop-blur-[var(--cal-blur)]">
            <Calendar mode="single" cellSize="sm" selected={selected} onSelect={handleSelect} defaultMonth={selected} />
          </div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

/* ------------------------------------- DateRangePicker ------------------------------------- */

export interface DateRangePickerProps
  extends Omit<React.ComponentProps<"button">, "value" | "defaultValue" | "onChange"> {
  value?: DateRange;
  defaultValue?: DateRange;
  onChange?: (range: DateRange | undefined) => void;
  /** How long the completed range stays visible before the popover closes. */
  closeDelay?: number;
  placeholder?: string;
  /** Controlled popover open state. */
  open?: boolean;
  /** Uncontrolled initial popover open state. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Passed through to the popover: set false to keep it on `side` even when
   *  that overflows the viewport. Useful when the surrounding layout reserves
   *  the popover's space and a flip would leave that reservation empty. */
  avoidCollisions?: boolean;
  /** Portal mount node for the popover content (defaults to `document.body`). */
  container?: HTMLElement | null;
  /** 日曆相對於欄位的對齊。預設 start（檔案畫的樣子）；兩個月的日曆有 722 寬，
   *  欄位只有 320，所以呼叫端如果是把欄位置中擺的，center 才不會讓日曆整片往
   *  右邊長出去。 */
  align?: "start" | "center" | "end";
}

function DateRangePicker({
  value,
  defaultValue,
  onChange,
  placeholder = "Select date range...",
  closeDelay = 700,
  disabled,
  className,
  open,
  defaultOpen = false,
  onOpenChange,
  avoidCollisions,
  container,
  align = "start",
  ...props
}: DateRangePickerProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isOpen = open ?? uncontrolledOpen;

  // A showcase can render a picker already open. Radix focuses content on
  // mount, so several open at once would fight over focus and yank the page to
  // whichever mounted last — suppress it for that first paint only, leaving
  // user-initiated opens to focus normally.
  const openedOnMountRef = React.useRef(isOpen);
  function handleOpenAutoFocus(event: Event) {
    if (!openedOnMountRef.current) return;
    openedOnMountRef.current = false;
    event.preventDefault();
  }
  const [internal, setInternal] = React.useState<DateRange | undefined>(defaultValue);
  const range = value ?? internal;

  // react-day-picker adjusts an existing complete range in place rather than
  // starting a new one: clicking a fresh start day keeps the old end, so the
  // very first click already produced {from, to} and closed the popover before
  // an end could be picked. Drive the two-click flow here instead — the first
  // click after opening always begins a new range, the second completes it.
  const [awaitingEnd, setAwaitingEnd] = React.useState(false);
  const closeTimerRef = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(closeTimerRef.current), []);

  function handleOpenChange(next: boolean) {
    clearTimeout(closeTimerRef.current);
    if (next) setAwaitingEnd(false);
    setUncontrolledOpen(next);
    onOpenChange?.(next);
  }

  function commit(next: DateRange | undefined) {
    setInternal(next);
    onChange?.(next);
  }

  function handleSelect(_next: DateRange | undefined, day: Date) {
    clearTimeout(closeTimerRef.current);
    if (!awaitingEnd) {
      commit({ from: day, to: undefined });
      setAwaitingEnd(true);
      return;
    }
    // Picking backwards is a normal way to correct the start, so order the two
    // clicks rather than rejecting the second.
    const from = range?.from ?? day;
    const [start, end] = day < from ? [day, from] : [from, day];
    commit({ from: start, to: end });
    setAwaitingEnd(false);
    // Hold the completed range on screen for a beat. Closing on the instant the
    // second date lands gives no confirmation of what was actually picked, and
    // the panel is the only place the range is drawn.
    closeTimerRef.current = setTimeout(() => handleOpenChange(false), closeDelay);
  }

  const label = range?.from ? `${formatISODate(range.from)}~${range.to ? formatISODate(range.to) : "…"}` : "";

  // react-day-picker renders no modifiers at all for a range whose end is still
  // open, so between the two clicks the calendar would show nothing while the
  // field already reads "2024-10-09~…". Hand it a single-day range instead: the
  // start draws as one pill, which is what a chosen start with no end is.
  const shownRange = range?.from && !range.to ? { from: range.from, to: range.from } : range;

  return (
    <PopoverPrimitive.Root open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverPrimitive.Trigger asChild>
        <button
          type="button"
          data-slot="date-range-picker-trigger"
          disabled={disabled}
          className={cn(dateTimeFieldClass, className)}
          {...props}
        >
          <span className={cn("truncate", !label && "text-muted-foreground")}>{label || placeholder}</span>
          <FieldIcons invalid={isInvalid(props["aria-invalid"])} />
        </button>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal container={container}>
        <PopoverPrimitive.Content
          align={align}
          sideOffset={8}
          avoidCollisions={avoidCollisions}
          onOpenAutoFocus={handleOpenAutoFocus}
          aria-label="選擇日期區間"
          className={popoverContentClass}
        >
          <div className="overflow-hidden rounded-md border border-[color:var(--cal-border)] bg-[color:var(--cal-bg)] shadow-[var(--cal-shadow)] backdrop-blur-[var(--cal-blur)]">
            <Calendar
              mode="range"
              cellSize="lg"
              numberOfMonths={2}
              hideWeekdays
              selected={shownRange}
              onSelect={handleSelect}
              defaultMonth={range?.from}
            />
          </div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

export { DatePicker, DateRangePicker };
