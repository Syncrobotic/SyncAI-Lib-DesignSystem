"use client";

import * as React from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker, useDayPicker, type DayPickerProps, type MonthCaptionProps } from "react-day-picker";

import { cn } from "@/lib/utils";

export type CalendarProps = DayPickerProps & {
  /** Cell size — `sm` (36px, single date picker) or `lg` (44px, range picker). */
  cellSize?: "sm" | "lg";
};

// The caption's chevron promised a month/year picker that did not exist. The
// panel it opens is rendered from the caption but positioned against `month`,
// so it covers the day grid rather than pushing it down.
const MonthPickerContext = React.createContext<{
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
} | null>(null);

const MONTH_LABELS = Array.from({ length: 12 }, (_, month) =>
  new Date(2024, month, 1).toLocaleDateString("en-US", { month: "short" }),
);

function MonthYearPanel({ month }: { month: Date }) {
  const { goToMonth } = useDayPicker();
  const picker = React.useContext(MonthPickerContext);
  const [year, setYear] = React.useState(month.getFullYear());

  return (
    <div
      data-slot="calendar-month-picker"
      className="absolute inset-x-0 bottom-0 top-8 z-10 flex flex-col gap-3 rounded-sm bg-[color:var(--popover)] p-2"
    >
      <div className="flex items-center justify-between px-1">
        <button
          type="button"
          className={navButtonClass}
          aria-label="Previous year"
          onClick={() => setYear((y) => y - 1)}
        >
          <ChevronLeft className="size-3.5" aria-hidden="true" />
        </button>
        <span className="font-sans text-sm font-bold text-foreground tabular-nums">{year}</span>
        <button
          type="button"
          className={navButtonClass}
          aria-label="Next year"
          onClick={() => setYear((y) => y + 1)}
        >
          <ChevronRight className="size-3.5" aria-hidden="true" />
        </button>
      </div>
      <div className="grid flex-1 grid-cols-3 gap-1">
        {MONTH_LABELS.map((label, index) => {
          const isCurrent = index === month.getMonth() && year === month.getFullYear();
          return (
            <button
              key={label}
              type="button"
              aria-current={isCurrent ? "true" : undefined}
              onClick={() => {
                goToMonth(new Date(year, index, 1));
                picker?.setOpen(false);
              }}
              className={cn(
                "flex cursor-pointer items-center justify-center rounded-sm font-sans text-sm outline-none transition-colors",
                "hover:bg-primary/10 focus-visible:ring-2 focus-visible:ring-ring/50",
                isCurrent ? "bg-primary font-bold text-primary-foreground" : "text-foreground",
              )}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const navButtonClass =
  "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-[color:var(--cal-caption-fg)] outline-none transition-colors hover:bg-primary/10 unavailable:cursor-not-allowed unavailable:text-(--text-disabled) unavailable:hover:bg-transparent";

function CalendarNavButton({ direction, large }: { direction: "previous" | "next"; large?: boolean }) {
  const { previousMonth, nextMonth, goToMonth } = useDayPicker();
  const target = direction === "previous" ? previousMonth : nextMonth;
  return (
    <button
      type="button"
      className={cn(navButtonClass, large && "size-9")}
      disabled={!target}
      aria-label={direction === "previous" ? "Previous month" : "Next month"}
      onClick={() => target && goToMonth(target)}
    >
      {direction === "previous" ? (
        <ChevronLeft className="size-5" aria-hidden="true" />
      ) : (
        <ChevronRight className="size-5" aria-hidden="true" />
      )}
    </button>
  );
}

function CalendarMonthCaption({ calendarMonth, displayIndex, className }: MonthCaptionProps) {
  const { months } = useDayPicker();
  const picker = React.useContext(MonthPickerContext);
  const isFirst = displayIndex === 0;
  const isLast = displayIndex === months.length - 1;
  const label = calendarMonth.date.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  if (months.length === 1) {
    const isOpen = picker?.open ?? false;
    return (
      // 24 tall (2691:200), the 16/24 title's own line.
      <div className={cn("flex h-6 items-center justify-between px-1", className)}>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-label={`${label} — choose month and year`}
          onClick={() => picker?.setOpen((value) => !value)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-md font-sans text-[16px]/[24px] font-bold text-[color:var(--cal-caption-fg)] outline-none transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          {label}
          <ChevronDown
            className={cn("size-5 opacity-70 transition-transform", isOpen && "rotate-180")}
            aria-hidden="true"
          />
        </button>
        <span className="flex items-center gap-1">
          <CalendarNavButton direction="previous" />
          <CalendarNavButton direction="next" />
        </span>
        {isOpen ? <MonthYearPanel month={calendarMonth.date} /> : null}
      </div>
    );
  }

  // Range caption: a 36px band with the month centred between a real nav button
  // on the outer edge and a matching spacer on the inner one, so both months
  // centre their label identically. Figma places the two labels ~11px off centre
  // in opposite directions, which reads as hand placement rather than intent.
  return (
    <div className={cn("flex h-9 items-center", className)}>
      {isFirst ? <CalendarNavButton direction="previous" large /> : <span className="size-9 shrink-0" />}
      <span className="flex-1 text-center font-sans text-[16px]/[24px] font-bold text-[color:var(--cal-caption-fg)]">
        {label}
      </span>
      {isLast ? <CalendarNavButton direction="next" large /> : <span className="size-9 shrink-0" />}
    </div>
  );
}

// The single calendar's day is 40 wide and 36 tall — not square. The library's
// own Calendar page (2691:225) lays the week out at x = 0, 40, 80 … 240 for a
// 280px grid with *no* horizontal gutter, and puts the 4px gap between the week
// rows instead. It was `size-9` here, which is the right height but 4px short,
// so a month came out 252 wide against the file's 280.
//
// There is no `lg` entry because there cannot be one: `cellSize="lg"` is the
// wide range layout, and that branch sizes its own day below.
const singleDayClass = "h-9 w-10";

// Every range surface is painted on the day button rather than its cell, so a
// range end keeps its own rounded pill. The file leaves a 3px gutter between
// each day, but the run of days in a row is joined here instead: the buttons
// span the full cell and only the ends are rounded.
const rangeEndsClass =
  "[&_button]:rounded-sm [&_button]:bg-[image:linear-gradient(135deg,var(--brand-btn-from)_0%,var(--brand-btn-to)_100%)] " +
  "[&_button]:shadow-[var(--cal-selected-shadow)] [&_button]:text-white [&_button]:[text-shadow:var(--cal-selected-text-shadow)]";

function Calendar({ className, classNames, cellSize = "sm", showOutsideDays = true, ...props }: CalendarProps) {
  // The range layout is not the single calendar scaled up: the file (859:12579)
  // splits it into two 359.5px columns divided by a 1px rule, each carrying its
  // own 32px padding, with no padding on the panel itself.
  const isWide = cellSize === "lg";
  // In range mode, react-day-picker marks *every* day between `from` and
  // `to` as `selected` (not just the endpoints) so it can be combined with
  // `range_start` / `range_middle` / `range_end`. Giving `selected` its own
  // solid background would then paint over the lighter `range_middle`
  // treatment for in-between days, since a day can match both modifiers at
  // once. Only single/multiple selection modes need `selected` to carry the
  // strong "picked" visual — range mode leaves it to the range_* modifiers.
  const isRange = props.mode === "range";
  const [monthPickerOpen, setMonthPickerOpen] = React.useState(false);

  return (
    <MonthPickerContext.Provider value={{ open: monthPickerOpen, setOpen: setMonthPickerOpen }}>
    <DayPicker
      data-slot="calendar"
      showOutsideDays={showOutsideDays}
      // 「固定 6 週」(2683:680): the panel keeps its height from month to month.
      fixedWeeks
      weekStartsOn={1}
      className={cn("w-fit font-sans", className)}
      formatters={{
        formatWeekdayName: (day) => day.toLocaleDateString("en-US", { weekday: "short" }).slice(0, 2),
      }}
      classNames={{
        root: "w-fit",
        months: isWide
          // 359.5 + 1px rule + 359.5 = the 720 the file draws. box-sizing is
          // border-box, so the second column carries the rule inside an extra
          // pixel of width rather than giving up one of its own.
          ? "flex [&>*]:w-[359.5px] [&>*+*]:w-[360.5px] [&>*+*]:border-l [&>*+*]:border-[color:var(--cal-border)]"
          : "flex flex-col gap-8 sm:flex-row sm:gap-12",
        // 8 between caption, weekdays and weeks in the single layout (2683:220).
        month: cn("relative flex flex-col", isWide ? "gap-8 p-8" : "gap-2"),
        month_grid: cn("w-full border-separate", isWide ? "border-spacing-y-0" : "border-spacing-y-1"),
        weekdays: "flex",
        weekday:
          // 大寫是規格的一部分，不是渲染巧合：格式器給的是 "Mo"，檔案畫的是 "MO"。
          // 這一排是小標不是可按的東西，所以留著全大寫與字距。
          cn(
            "flex-1 text-center font-sans text-[10px] uppercase text-[color:var(--cal-weekday-fg)]",
            // Single: a 20px row of 10/14 Medium (2691:211). The wide range
            // layout keeps the spacing its own file (859:12579) gives it.
            isWide ? "pt-4 pb-0 leading-[15px] font-normal" : "flex h-5 items-center justify-center leading-[14px] font-medium",
          ),
        weeks: "flex flex-col gap-1",
        week: "flex w-full",
        day: cn("p-0 text-center align-middle", isWide && "w-[42.21px]"),
        day_button: cn(
          "mx-auto flex items-center justify-center rounded-sm font-sans text-[14px]/[1.2] font-normal text-[color:var(--cal-day-fg)] outline-none transition-colors hover:bg-primary/10 focus-visible:ring-2 focus-visible:ring-ring/50 unavailable:cursor-not-allowed unavailable:text-[color:var(--cal-disabled-fg)] unavailable:hover:bg-transparent",
          // Range cells are 44 tall and fill their column, so consecutive days
          // in a row meet with no seam.
          isWide ? "h-11 w-full" : singleDayClass,
        ),
        range_start: rangeEndsClass,
        range_end: rangeEndsClass,
        // Not on an outside day: the file leaves the neighbouring month's dates
        // plain even where they fall inside the range. react-day-picker adds no
        // classes of its own, so `outside` below carries a plain marker class
        // for this to hang on.
        // Square, so neighbours merge into one bar rather than pinching at the
        // 8px radius day_button carries for hover; the ends of the range are
        // rounded by range_start / range_end.
        range_middle:
          "[&:not(.day-outside)_button]:rounded-none [&:not(.day-outside)_button]:bg-[var(--cal-range-bg)] " +
          "[&:not(.day-outside)_button]:text-[color:var(--cal-range-fg)]",
        selected: isRange ? "" : rangeEndsClass,
        // Outline and bold brand ink (2683:137). Not on a selected day: the
        // gradient already says more than the outline would.
        today:
          "[&:not([data-selected])_button]:border [&:not([data-selected])_button]:border-[color:var(--cal-today-border)] " +
          "[&:not([data-selected])_button]:font-bold [&:not([data-selected])_button]:text-[color:var(--cal-today-fg)]",
        // Dims the number rather than the cell, so a range end landing on an
        // outside day keeps its pill. The marker class is what range_middle
        // tests against.
        outside:
          "day-outside [&_button]:text-[color:var(--cal-outside-fg)] [&_button]:opacity-[var(--cal-outside-opacity)]",
        disabled: "text-muted-foreground/30 pointer-events-none",
        hidden: "invisible",
        ...classNames,
      }}
      components={{
        MonthCaption: CalendarMonthCaption,
      }}
      hideNavigation
      {...props}
    />
    </MonthPickerContext.Provider>
  );
}

export { Calendar };
