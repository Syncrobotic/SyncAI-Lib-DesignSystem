"use client";

import * as React from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker, useDayPicker, type DayPickerProps, type MonthCaptionProps } from "react-day-picker";

import { cn } from "@/lib/utils";

export type CalendarProps = DayPickerProps & {
  /** Cell size — `sm` (36px, single date picker) or `lg` (44px, range picker). */
  cellSize?: "sm" | "lg";
};

const navButtonClass =
  "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-foreground/70 outline-none transition-colors hover:bg-primary/10 hover:text-foreground disabled:pointer-events-none disabled:opacity-30";

function CalendarNavButton({ direction }: { direction: "previous" | "next" }) {
  const { previousMonth, nextMonth, goToMonth } = useDayPicker();
  const target = direction === "previous" ? previousMonth : nextMonth;
  return (
    <button
      type="button"
      className={navButtonClass}
      disabled={!target}
      aria-label={direction === "previous" ? "Previous month" : "Next month"}
      onClick={() => target && goToMonth(target)}
    >
      {direction === "previous" ? (
        <ChevronLeft className="size-3.5" aria-hidden="true" />
      ) : (
        <ChevronRight className="size-3.5" aria-hidden="true" />
      )}
    </button>
  );
}

function CalendarMonthCaption({ calendarMonth, displayIndex, className }: MonthCaptionProps) {
  const { months } = useDayPicker();
  const isFirst = displayIndex === 0;
  const isLast = displayIndex === months.length - 1;
  const label = calendarMonth.date.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  if (months.length === 1) {
    return (
      <div className={cn("flex h-8 items-center justify-between px-1", className)}>
        <span className="inline-flex items-center gap-1.5 font-sans text-base font-bold text-foreground">
          {label}
          <ChevronDown className="size-3 text-foreground/50" aria-hidden="true" />
        </span>
        <span className="flex items-center gap-1.5">
          <CalendarNavButton direction="previous" />
          <CalendarNavButton direction="next" />
        </span>
      </div>
    );
  }

  return (
    <div className={cn("flex h-8 items-center gap-2 px-1", className)}>
      {isFirst ? <CalendarNavButton direction="previous" /> : null}
      <span className={cn("font-sans text-[18px] font-bold text-foreground", isLast && "ml-auto")}>{label}</span>
      {isLast ? <CalendarNavButton direction="next" /> : null}
    </div>
  );
}

const cellSizeClass = { sm: "size-9", lg: "size-11" };

const rangeEndsClass =
  "rounded-[8px] bg-[image:linear-gradient(135deg,var(--primary)_0%,var(--brand-btn-to)_100%)] font-bold text-primary-foreground shadow-e2 [&_button]:text-primary-foreground";

function Calendar({ className, classNames, cellSize = "sm", showOutsideDays = true, ...props }: CalendarProps) {
  // In range mode, react-day-picker marks *every* day between `from` and
  // `to` as `selected` (not just the endpoints) so it can be combined with
  // `range_start` / `range_middle` / `range_end`. Giving `selected` its own
  // solid background would then paint over the lighter `range_middle`
  // treatment for in-between days, since a day can match both modifiers at
  // once. Only single/multiple selection modes need `selected` to carry the
  // strong "picked" visual — range mode leaves it to the range_* modifiers.
  const isRange = props.mode === "range";

  return (
    <DayPicker
      data-slot="calendar"
      showOutsideDays={showOutsideDays}
      weekStartsOn={1}
      className={cn("w-fit font-sans", className)}
      formatters={{
        formatWeekdayName: (day) => day.toLocaleDateString("en-US", { weekday: "short" }).slice(0, 2).toUpperCase(),
      }}
      classNames={{
        root: "w-fit",
        months: "flex flex-col gap-8 sm:flex-row sm:gap-12",
        month: "flex flex-col gap-4",
        month_grid: "w-full border-separate border-spacing-y-1",
        weekdays: "flex",
        weekday: "flex-1 pb-2 text-center font-sans text-[10px] font-bold tracking-wide text-muted-foreground uppercase",
        weeks: "flex flex-col gap-1",
        week: "flex w-full",
        day: "p-0 text-center align-middle",
        day_button: cn(
          "mx-auto flex items-center justify-center rounded-[8px] font-sans text-sm font-normal text-foreground outline-none transition-colors hover:bg-primary/10 focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-40",
          cellSizeClass[cellSize],
        ),
        range_start: rangeEndsClass,
        range_end: rangeEndsClass,
        range_middle: "bg-primary/10 font-semibold text-primary [&_button]:text-primary",
        selected: isRange ? "" : rangeEndsClass,
        today: "",
        outside: "text-muted-foreground/40",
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
  );
}

export { Calendar };
