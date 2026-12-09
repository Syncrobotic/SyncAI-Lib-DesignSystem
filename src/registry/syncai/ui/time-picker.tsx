"use client";

import * as React from "react";
import { Clock } from "lucide-react";
import { Popover as PopoverPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";
import { dateTimeFieldClass } from "@/registry/syncai/ui/date-picker";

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

const DEFAULT_TIME: TimeValue = { hours: 8, minutes: 28, seconds: 43 };

/* ---------------------------------------- Dial column --------------------------------------- */

const ITEM_HEIGHT = 48;
const ITEM_GAP = 4;
const ITEM_PITCH = ITEM_HEIGHT + ITEM_GAP;
const VIEWPORT_HEIGHT = 256;
// Half-item padding at both ends, which makes an item's centred scrollTop
// exactly index * pitch.
const EDGE_PAD = (VIEWPORT_HEIGHT - ITEM_HEIGHT) / 2;
// The values are laid out three times over. Scrolling stays in the middle copy:
// once it drifts into the outer third the scroll position is shifted by exactly
// one copy, which is invisible because the numbers there are identical. That is
// what makes the wheel continuous — 59 rolls on to 00 in either direction — with
// no list long enough to run out of.
const COPIES = 3;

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
  const listRef = React.useRef<HTMLDivElement>(null);
  const frameRef = React.useRef(0);
  const draggingRef = React.useRef<{ y: number; top: number; moved: boolean } | null>(null);
  const mountedRef = React.useRef(false);

  const cycle = max * ITEM_PITCH;
  const items = React.useMemo(() => Array.from({ length: max * COPIES }, (_, i) => i % max), [max]);

  const indexOf = React.useCallback((top: number) => Math.round(top / ITEM_PITCH), []);
  const valueAt = React.useCallback((top: number) => ((indexOf(top) % max) + max) % max, [indexOf, max]);
  // Park a value in the middle copy.
  const topFor = React.useCallback((v: number) => cycle + v * ITEM_PITCH, [cycle]);

  React.useLayoutEffect(() => {
    const el = listRef.current;
    if (!el) return;
    if (!mountedRef.current) {
      mountedRef.current = true;
      el.scrollTop = topFor(value);
      return;
    }
    // A gesture has already left the list on its own value, so this only runs
    // for changes from elsewhere and cannot fight the scroll.
    if (valueAt(el.scrollTop) === value) return;
    el.scrollTo({ top: topFor(value), behavior: "smooth" });
  }, [value, topFor, valueAt]);

  React.useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  function handleScroll() {
    if (frameRef.current) return;
    // Coalesce to one read per frame: the browser fires scroll far more often
    // than it paints, and doing this work per event is what made it stutter.
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = 0;
      const el = listRef.current;
      if (!el) return;
      if (el.scrollTop < cycle * 0.5) el.scrollTop += cycle;
      else if (el.scrollTop > cycle * 1.5) el.scrollTop -= cycle;
      const next = valueAt(el.scrollTop);
      if (next !== value) onChange(next);
    });
  }

  // Touch already scrolls natively, with momentum a synthetic drag cannot match,
  // so only the mouse is handled here.
  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const el = listRef.current;
    if (!el) return;
    draggingRef.current = { y: event.clientY, top: el.scrollTop, moved: false };
    el.setPointerCapture(event.pointerId);
    // Free movement while dragging; snapping resumes on release.
    el.style.scrollSnapType = "none";
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = draggingRef.current;
    const el = listRef.current;
    if (!drag || !el) return;
    const delta = event.clientY - drag.y;
    if (Math.abs(delta) > 3) drag.moved = true;
    el.scrollTop = drag.top - delta;
  }

  function endDrag(event: React.PointerEvent<HTMLDivElement>) {
    const drag = draggingRef.current;
    const el = listRef.current;
    if (!drag || !el) return;
    draggingRef.current = null;
    el.releasePointerCapture?.(event.pointerId);
    el.style.scrollSnapType = "";
    if (drag.moved) el.scrollTo({ top: indexOf(el.scrollTop) * ITEM_PITCH, behavior: "smooth" });
  }

  // A drag that ends over an item must not also count as picking it.
  function handleClickCapture(event: React.MouseEvent<HTMLDivElement>) {
    const drag = draggingRef.current;
    if (drag?.moved) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const step =
      event.key === "ArrowDown" ? 1
      : event.key === "ArrowUp" ? -1
      : event.key === "PageDown" ? 5
      : event.key === "PageUp" ? -5
      : 0;
    if (step === 0) return;
    event.preventDefault();
    // Wrapping here too, so the keyboard behaves like the wheel.
    onChange(((value + step) % max + max) % max);
  }

  const labelId = React.useId();

  return (
    <div className="flex flex-col items-center" data-slot="time-picker-column">
      <span
        id={labelId}
        className="pb-4 font-sans text-[10px]/[15px] font-bold tracking-[-0.5px] text-[color:var(--tp-label-fg)]"
      >
        {label}
      </span>
      <div
        ref={listRef}
        role="listbox"
        aria-labelledby={labelId}
        aria-activedescendant={`${labelId}-${value}`}
        tabIndex={0}
        onScroll={handleScroll}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={handleClickCapture}
        style={{ paddingTop: EDGE_PAD, paddingBottom: EDGE_PAD }}
        className={cn(
          "flex h-[256px] w-16 snap-y snap-mandatory flex-col items-center gap-1 overflow-y-auto",
          "rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
          "cursor-grab active:cursor-grabbing select-none",
          // Hide the scrollbar without losing the scrolling itself.
          "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          // The panel behind this is backdrop-blurred, and without containment
          // every scrolled frame repaints that blur.
          "[contain:paint] [will-change:scroll-position]",
          // Fade the ends so the column reads as a wheel.
          "[mask-image:linear-gradient(to_bottom,transparent,#000_22%,#000_78%,transparent)]",
        )}
      >
        {items.map((entry, index) => {
          const isSelected = entry === value;
          return (
            <button
              key={index}
              id={isSelected ? `${labelId}-${value}` : undefined}
              type="button"
              role="option"
              tabIndex={-1}
              aria-selected={isSelected}
              onClick={() => onChange(entry)}
              className={cn(
                "flex h-12 w-full shrink-0 snap-center items-center justify-center font-sans text-[24px]/[1.2] tabular-nums",
                isSelected
                  ? "rounded-sm bg-[var(--tp-selected-bg)] text-[color:var(--tp-selected-fg)]"
                  : "rounded-xs text-[color:var(--tp-item-fg)] opacity-40",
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

// The column label (15px line + 16px padding) sits above the scroll viewport,
// so a separator has to clear it before centring against the selected row —
// otherwise it lands a row high.
const LABEL_BLOCK = 31;

function Separator() {
  return (
    // spec-exempt（字級）：這個 36px 不是字級，是一個配合滾輪高度的符號。選中那
    // 一列的數字是 24px，冒號比它大一階半，三欄的間隔才壓得住；收到字級表上的
    // 24 會讓分隔符與數字同大小，看起來像第四欄數字。稽核掃描會跳過這一處。
    <span
      style={{ marginTop: LABEL_BLOCK, height: VIEWPORT_HEIGHT }}
      className="flex items-center font-brand text-[36px]/[1.1] font-bold text-[color:var(--tp-sep-fg)]"
      aria-hidden="true"
    >
      :
    </span>
  );
}

function DigitalDial({ value, onChange }: { value: TimeValue; onChange: (value: TimeValue) => void }) {
  return (
    <div
      data-slot="time-picker-dial"
      className="flex items-center gap-6 rounded-md border border-[color:var(--cal-border)] bg-[color:var(--cal-bg)] px-8 py-8 shadow-[var(--tp-shadow)] backdrop-blur-[var(--cal-blur)]"
    >
      <DialColumn label="Hours" value={value.hours} max={24} onChange={(hours) => onChange({ ...value, hours })} />
      <Separator />
      <DialColumn
        label="Minutes"
        value={value.minutes}
        max={60}
        onChange={(minutes) => onChange({ ...value, minutes })}
      />
      <Separator />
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
  /** Passed through to the popover: set false to keep it on `side` even when
   *  that overflows the viewport. Useful when the surrounding layout reserves
   *  the popover's space and a flip would leave that reservation empty. */
  avoidCollisions?: boolean;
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
  avoidCollisions,
  container,
  ...props
}: TimePickerProps) {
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
          className={cn(dateTimeFieldClass, className)}
          {...props}
        >
          <span className="truncate tabular-nums">{formatTime(time)}</span>
          <Clock className="size-5 shrink-0 opacity-[var(--dtp-icon-opacity)]" aria-hidden="true" />
        </button>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal container={container}>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={8}
          avoidCollisions={avoidCollisions}
          onOpenAutoFocus={handleOpenAutoFocus}
          aria-label="選擇時間"
          className="z-50 w-fit outline-none data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2"
        >
          <DigitalDial value={time} onChange={handleChange} />
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

export { TimePicker, DigitalDial, formatTime };
