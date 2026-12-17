"use client";

import * as React from "react";
import { Group, Panel, Separator, useDefaultLayout, type GroupProps, type PanelProps, type SeparatorProps } from "react-resizable-panels";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

// Resizable — built in code first, then drawn into the Figma library
// (page "Resizable", component set 2881:216).
//
// Panels resized by dragging the line between them, or from the keyboard: Tab
// to a handle, the arrow keys to move it, Home / End to the ends, Enter to fold
// a collapsible panel, F6 to the next handle. Double-click puts a handle back.
// Built on react-resizable-panels 4. The line is Divider's colour, the focus
// grey on hover, and the brand while it is dragged or focused; focus widens
// it to a 3-wide brand bar and puts two brand steps either side. The grip is
// the focus grey, not --input as the org kit has it: a pale grip on a white
// panel was as hard to find as the line it is meant to mark.
// On touch the hit area is 44 wide however thin the line looks.

type Size = number | string;
/** 數字當百分比（40 是 40%），字串照它自己的單位（"240px"、"20rem"）。 */
const size = (value: Size | undefined) => (typeof value === "number" ? `${value}%` : value);

/** 不記尺寸時給 useDefaultLayout 的空儲存區，hook 不能有條件地呼叫。 */
const noStorage = { getItem: () => null, setItem: () => {} };

export interface ResizablePanelGroupProps extends Omit<GroupProps, "orientation"> {
  /** horizontal 是左右並排（預設），vertical 是上下疊。 */
  orientation?: "horizontal" | "vertical";
  /** 跟 orientation 一樣，react-resizable-panels 3 用的名字。 */
  direction?: "horizontal" | "vertical";
  /** 用這個名字把尺寸記在這個瀏覽器裡。每個 Panel 都要有 id，記下的尺寸才找得到它。 */
  autoSaveId?: string;
}

function ResizablePanelGroup({
  orientation,
  direction,
  autoSaveId,
  className,
  defaultLayout,
  onLayoutChanged,
  ...props
}: ResizablePanelGroupProps) {
  const axis = orientation ?? direction ?? "horizontal";
  const saved = useDefaultLayout({ id: autoSaveId ?? "resizable", storage: autoSaveId ? undefined : noStorage });
  return (
    <Group
      data-slot="resizable-panel-group"
      data-orientation={axis}
      orientation={axis}
      resizeTargetMinimumSize={{ coarse: 44, fine: 10 }}
      defaultLayout={autoSaveId ? (saved.defaultLayout ?? defaultLayout) : defaultLayout}
      onLayoutChanged={(layout, meta) => {
        if (autoSaveId) saved.onLayoutChanged(layout, meta);
        onLayoutChanged?.(layout, meta);
      }}
      className={cn("flex size-full", axis === "vertical" && "flex-col", className)}
      {...props}
    />
  );
}

export interface ResizablePanelProps
  extends Omit<PanelProps, "defaultSize" | "minSize" | "maxSize" | "collapsedSize" | "collapsedThreshold"> {
  /** 一開始的大小。數字是群組的百分比，字串帶單位。 */
  defaultSize?: Size;
  /** 拖到最小可以多小，單位同上。設了它面板才不會不小心縮到沒有。 */
  minSize?: Size;
  /** 拖到最大可以多大，單位同上。 */
  maxSize?: Size;
  /** 收合後的大小（要配 collapsible），預設 0。 */
  collapsedSize?: Size;
  /** 拖過 minSize 多遠才收合。 */
  collapsedThreshold?: Size;
}

function ResizablePanel({ defaultSize, minSize, maxSize, collapsedSize, collapsedThreshold, ...props }: ResizablePanelProps) {
  return (
    <Panel
      data-slot="resizable-panel"
      defaultSize={size(defaultSize)}
      minSize={size(minSize)}
      maxSize={size(maxSize)}
      collapsedSize={size(collapsedSize)}
      collapsedThreshold={size(collapsedThreshold)}
      {...props}
    />
  );
}

export interface ResizableHandleProps extends SeparatorProps {
  /** 線上加一個看得到的握把。觸控螢幕上細線很難找，那時候要開。 */
  withHandle?: boolean;
}

/* The library starts a drag from any pointerdown near a line, listening on the
 * document in the capture phase, and steps aside for one already
 * defaultPrevented. Window capture runs before it, so a step is never taken
 * for a drag even once the line has moved up under it. */
let stepsGuarded = false;
function guardSteps() {
  if (stepsGuarded || typeof window === "undefined") return;
  stepsGuarded = true;
  window.addEventListener(
    "pointerdown",
    (event) => {
      if ((event.target as Element | null)?.closest?.("[data-slot=resizable-steps]")) event.preventDefault();
    },
    true,
  );
}

/** Pointer-only steps beside a focused handle (WCAG 2.5.7, a way to resize
 *  without dragging). Each sends the handle the arrow key it stands for, so a
 *  step is the keyboard's 5% and keeps to minSize and maxSize. They show
 *  while the line is hovered or focused, right against it so the pointer can
 *  cross from the line onto them without them going away. They stay put
 *  while clicked so the next click lands on the same button, and go back
 *  beside the line once the pointer leaves. Screen readers skip them; the
 *  arrow keys already do this. */
function HandleSteps() {
  const ref = React.useRef<HTMLSpanElement>(null);
  // Where the line stood at the first click of a run; null between runs.
  const anchor = React.useRef<number | null>(null);

  React.useEffect(() => {
    guardSteps();
    const steps = ref.current;
    const handle = steps?.closest<HTMLElement>("[data-separator]");
    if (!steps || !handle) return;
    // aria-valuenow changes in the same commit as the panel sizes, so the
    // line has its new place by the time this runs.
    const observer = new MutationObserver(() => {
      if (anchor.current === null) return;
      const across = handle.getAttribute("aria-orientation") === "vertical";
      const rect = handle.getBoundingClientRect();
      const shift = anchor.current - (across ? rect.left : rect.top);
      steps.style.translate = across ? `${shift}px 0` : `0 ${shift}px`;
    });
    observer.observe(handle, { attributes: true, attributeFilter: ["aria-valuenow"] });
    return () => observer.disconnect();
  }, []);

  const settle = () => {
    anchor.current = null;
    if (ref.current) ref.current.style.translate = "";
  };
  const step = (event: React.MouseEvent<HTMLButtonElement>) => {
    const forward = event.currentTarget.dataset.step === "forward";
    const handle = event.currentTarget.closest<HTMLElement>("[data-separator]");
    if (!handle) return;
    const across = handle.getAttribute("aria-orientation") === "vertical";
    if (anchor.current === null) {
      const rect = handle.getBoundingClientRect();
      anchor.current = across ? rect.left : rect.top;
    }
    const key = across ? (forward ? "ArrowRight" : "ArrowLeft") : forward ? "ArrowDown" : "ArrowUp";
    handle.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
  };
  // --brand-accent 不是 --brand-active：深色下 #5347a8 在 #161626 上不到 3:1，accent 是 #c7bfff。
  const button =
    "pointer-events-auto absolute flex size-6 cursor-pointer items-center justify-center rounded-full bg-(--bg-surface) text-(--brand-accent) shadow-e1 ring-1 ring-(--menu-surface-border) transition-colors hover:bg-(--fill-subtle) active:bg-(--menu-item-hover-bg) [&_svg]:size-3.5";
  return (
    <span
      ref={ref}
      aria-hidden
      data-slot="resizable-steps"
      className="pointer-events-none absolute inset-0 z-20 hidden group-hover/handle:block in-data-[separator=focus]:block in-data-[separator=hover]:block"
    >
      {/* 按下去不能把焦點從分隔線搶走，不然按鈕就跟著消失了。 */}
      <button
        type="button"
        tabIndex={-1}
        onMouseDown={(event) => event.preventDefault()}
        onPointerLeave={settle}
        data-step="back"
        onClick={step}
        className={cn(button, "top-1/2 right-1.5 -translate-y-1/2 in-aria-[orientation=horizontal]:top-auto in-aria-[orientation=horizontal]:right-auto in-aria-[orientation=horizontal]:bottom-1.5 in-aria-[orientation=horizontal]:left-1/2 in-aria-[orientation=horizontal]:translate-y-0 in-aria-[orientation=horizontal]:-translate-x-1/2")}
      >
        <ChevronLeft className="in-aria-[orientation=horizontal]:rotate-90" />
      </button>
      <button
        type="button"
        tabIndex={-1}
        onMouseDown={(event) => event.preventDefault()}
        onPointerLeave={settle}
        data-step="forward"
        onClick={step}
        className={cn(button, "top-1/2 left-1.5 -translate-y-1/2 in-aria-[orientation=horizontal]:top-1.5 in-aria-[orientation=horizontal]:left-1/2 in-aria-[orientation=horizontal]:translate-y-0 in-aria-[orientation=horizontal]:-translate-x-1/2")}
      >
        <ChevronRight className="in-aria-[orientation=horizontal]:rotate-90" />
      </button>
    </span>
  );
}

function ResizableHandle({ withHandle, className, children, ...props }: ResizableHandleProps) {
  return (
    <Separator
      data-slot="resizable-handle"
      className={cn(
        // 預設是左右並排的直線；aria-orientation=horizontal 是上下疊時的橫線。
        "group/handle relative flex w-px items-center justify-center bg-(--divider-color) transition-colors outline-none",
        "aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full",
        "data-[separator=hover]:bg-(--focus-outline) data-[separator=active]:bg-(--brand-accent)",
        // 焦點是 3 寬的品牌色線：外加焦點框的話，1 寬的線兩側會各多一條灰線，看起來是三條。
        "data-[separator=focus]:bg-(--brand-accent) data-[separator=focus]:shadow-[0_0_0_1px_var(--brand-accent)]",
        className,
      )}
      {...props}
    >
      {withHandle ? (
        <div
          data-slot="resizable-grip"
          aria-hidden
          className="z-10 h-6 w-1 shrink-0 rounded-full bg-(--focus-outline) ring-2 ring-(--card) transition-colors in-aria-[orientation=horizontal]:h-1 in-aria-[orientation=horizontal]:w-6 in-data-[separator=active]:bg-(--brand-accent) in-data-[separator=focus]:bg-(--brand-accent)"
        />
      ) : null}
      {props.disabled ? null : <HandleSteps />}
      {children}
    </Separator>
  );
}

export { ResizablePanelGroup, ResizablePanel, ResizableHandle };
