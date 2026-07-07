"use client";

import * as React from "react";
import { CalendarDays } from "lucide-react";
import { Popover as PopoverPrimitive } from "radix-ui";
import type { DateRange } from "react-day-picker";

import { cn } from "@/lib/utils";
import { inputVariants } from "@/registry/syncai/ui/input";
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

const triggerClass = "cursor-pointer justify-between disabled:cursor-not-allowed";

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
  container,
  ...props
}: DatePickerProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isOpen = open ?? uncontrolledOpen;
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
          className={cn(inputVariants(), triggerClass, className)}
          {...props}
        >
          <span className={cn("truncate", !selected && "text-muted-foreground")}>
            {selected ? formatISODate(selected) : placeholder}
          </span>
          <CalendarDays className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        </button>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal container={container}>
        <PopoverPrimitive.Content align="start" sideOffset={8} className={popoverContentClass}>
          <div className="rounded-[12px] border border-border/60 bg-popover/95 p-[21px] text-popover-foreground shadow-e3 backdrop-blur-[12px]">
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
  placeholder?: string;
  /** Controlled popover open state. */
  open?: boolean;
  /** Uncontrolled initial popover open state. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Portal mount node for the popover content (defaults to `document.body`). */
  container?: HTMLElement | null;
}

function DateRangePicker({
  value,
  defaultValue,
  onChange,
  placeholder = "Select date range...",
  disabled,
  className,
  open,
  defaultOpen = false,
  onOpenChange,
  container,
  ...props
}: DateRangePickerProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isOpen = open ?? uncontrolledOpen;
  const [internal, setInternal] = React.useState<DateRange | undefined>(defaultValue);
  const range = value ?? internal;

  function handleOpenChange(next: boolean) {
    setUncontrolledOpen(next);
    onOpenChange?.(next);
  }

  function handleSelect(next: DateRange | undefined) {
    setInternal(next);
    onChange?.(next);
    if (next?.from && next?.to) handleOpenChange(false);
  }

  const label = range?.from ? `${formatISODate(range.from)}~${range.to ? formatISODate(range.to) : "…"}` : "";

  return (
    <PopoverPrimitive.Root open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverPrimitive.Trigger asChild>
        <button
          type="button"
          data-slot="date-range-picker-trigger"
          disabled={disabled}
          className={cn(inputVariants(), triggerClass, className)}
          {...props}
        >
          <span className={cn("truncate", !label && "text-muted-foreground")}>{label || placeholder}</span>
          <CalendarDays className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        </button>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal container={container}>
        <PopoverPrimitive.Content align="start" sideOffset={8} className={popoverContentClass}>
          <div className="rounded-[8px] border border-primary/10 bg-popover/95 p-8 text-popover-foreground shadow-e3">
            <Calendar
              mode="range"
              cellSize="lg"
              numberOfMonths={2}
              hideWeekdays
              selected={range}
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
