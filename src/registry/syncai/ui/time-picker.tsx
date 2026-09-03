"use client";

import * as React from "react";
import { Clock } from "lucide-react";
import { Popover as PopoverPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";
import { inputVariants } from "@/registry/syncai/ui/input";

export interface TimeValue {
  hours: number;
  minutes: number;
  seconds: number;
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function formatTime(value: TimeValue) {
  return `${pad(value.hours)}:${pad(value.minutes)}:${pad(value.seconds)}`;
}

function wrap(value: number, max: number) {
  return ((value % max) + max) % max;
}

const DEFAULT_TIME: TimeValue = { hours: 8, minutes: 28, seconds: 43 };

/* ---------------------------------------- Dial column --------------------------------------- */

function DialColumn({
  label,
  value,
  max,
  onChange,
}: {
  label: string;
  value: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const windowValues = [-2, -1, 0, 1, 2].map((offset) => wrap(value + offset, max));

  function handleWheel(event: React.WheelEvent<HTMLDivElement>) {
    event.preventDefault();
    onChange(wrap(value + (event.deltaY > 0 ? 1 : -1), max));
  }

  return (
    <div className="flex flex-col items-center gap-4" data-slot="time-picker-column">
      <span className="font-sans text-[10px] font-bold tracking-[-0.5px] text-primary uppercase">{label}</span>
      <div
        onWheel={handleWheel}
        className="flex h-[240px] w-16 flex-col items-center justify-center gap-1 overflow-hidden"
      >
        {windowValues.map((entry, index) => {
          const isCenter = index === 2;
          return (
            <button
              key={`${entry}-${index}`}
              type="button"
              onClick={() => onChange(entry)}
              aria-current={isCenter || undefined}
              className={cn(
                "flex h-11 w-full shrink-0 items-center justify-center rounded-[4px] font-sans text-2xl tabular-nums transition-colors",
                isCenter
                  ? "bg-primary/[0.08] font-bold text-primary"
                  : "text-foreground/70 opacity-40 hover:opacity-70",
              )}
            >
              {pad(entry)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function DigitalDial({ value, onChange }: { value: TimeValue; onChange: (value: TimeValue) => void }) {
  return (
    <div
      data-slot="time-picker-dial"
      className="flex items-center gap-6 rounded-[16px] border border-white/20 bg-white/60 px-8 py-8 shadow-e3 backdrop-blur-md dark:bg-popover/60"
    >
      <DialColumn label="Hours" value={value.hours} max={24} onChange={(hours) => onChange({ ...value, hours })} />
      <span className="pb-11 font-sans text-3xl font-bold text-muted-foreground/40" aria-hidden="true">
        :
      </span>
      <DialColumn
        label="Minutes"
        value={value.minutes}
        max={60}
        onChange={(minutes) => onChange({ ...value, minutes })}
      />
      <span className="pb-11 font-sans text-3xl font-bold text-muted-foreground/40" aria-hidden="true">
        :
      </span>
      <DialColumn
        label="Seconds"
        value={value.seconds}
        max={60}
        onChange={(seconds) => onChange({ ...value, seconds })}
      />
    </div>
  );
}

/* ---------------------------------------- TimePicker ----------------------------------------- */

export interface TimePickerProps extends Omit<React.ComponentProps<"button">, "value" | "defaultValue" | "onChange"> {
  value?: TimeValue;
  defaultValue?: TimeValue;
  onChange?: (value: TimeValue) => void;
  /** Controlled popover open state. */
  open?: boolean;
  /** Uncontrolled initial popover open state. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Portal mount node for the popover content (defaults to `document.body`). */
  container?: HTMLElement | null;
}

function TimePicker({
  value,
  defaultValue = DEFAULT_TIME,
  onChange,
  disabled,
  className,
  open,
  defaultOpen = false,
  onOpenChange,
  container,
  ...props
}: TimePickerProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isOpen = open ?? uncontrolledOpen;
  const [internal, setInternal] = React.useState<TimeValue>(defaultValue);
  const time = value ?? internal;

  function handleOpenChange(next: boolean) {
    setUncontrolledOpen(next);
    onOpenChange?.(next);
  }

  function handleChange(next: TimeValue) {
    setInternal(next);
    onChange?.(next);
  }

  return (
    <PopoverPrimitive.Root open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverPrimitive.Trigger asChild>
        <button
          type="button"
          data-slot="time-picker-trigger"
          disabled={disabled}
          className={cn(inputVariants(), "cursor-pointer justify-between disabled:cursor-not-allowed", className)}
          {...props}
        >
          <span className="truncate tabular-nums">{formatTime(time)}</span>
          <Clock className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        </button>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal container={container}>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={8}
          className="z-50 w-fit outline-none data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2"
        >
          <DigitalDial value={time} onChange={handleChange} />
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

export { TimePicker, DigitalDial, formatTime };
