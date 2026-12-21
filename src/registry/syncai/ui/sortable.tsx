"use client";

import * as React from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";

import { cn } from "@/lib/utils";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/registry/syncai/ui/dropdown-menu";

// Sortable — Figma 2930:2077 (page "Sortable" 2930:1035), drawn back from this code; the handle icon is grip-vertical 2929:1802.
//
// A list or grid reordered through a handle (dnd-kit): drag it with a pointer
// or a finger, or focus it and press Space, move with the arrows, Space to
// drop, Esc to cancel. Every move is announced by the item's name. A click or
// tap on the handle without dragging opens Move up / Move down instead, so
// reordering never needs a drag (WCAG 2.5.7). Only the handle drags; the rest
// of the row stays clickable.

export interface SortableLabels {
  instructions: string;
  pickedUp: (name: string, position: number, total: number) => string;
  moved: (name: string, position: number, total: number) => string;
  dropped: (name: string, position: number, total: number) => string;
  cancelled: (name: string) => string;
  moveUp: string;
  moveDown: string;
  moveEarlier: string;
  moveLater: string;
}

export const defaultSortableLabels: SortableLabels = {
  instructions:
    "To pick up an item, press Space. Use the arrow keys to move it, Space to drop it, or Escape to cancel.",
  pickedUp: (name, p, n) => `Picked up ${name}, position ${p} of ${n}.`,
  moved: (name, p, n) => `${name} moved to position ${p} of ${n}.`,
  dropped: (name, p, n) => `${name} dropped at position ${p} of ${n}.`,
  cancelled: (name) => `Move cancelled. ${name} is back where it was.`,
  moveUp: "Move up",
  moveDown: "Move down",
  moveEarlier: "Move earlier",
  moveLater: "Move later",
};

interface SortableContextValue {
  ids: UniqueIdentifier[];
  layout: "list" | "grid";
  labels: SortableLabels;
  container?: HTMLElement | null;
  /** When the last drag ended: the click that follows a drop must not open the menu. */
  lastDrop: React.RefObject<number>;
  move: (id: UniqueIdentifier, by: -1 | 1) => void;
}

const SortableCtx = React.createContext<SortableContextValue | null>(null);
const ItemCtx = React.createContext<{ id: UniqueIdentifier; index: number; sortable: ReturnType<typeof useSortable> } | null>(
  null,
);

function useCtx<T>(ctx: React.Context<T | null>, part: string) {
  const value = React.useContext(ctx);
  if (!value) throw new Error(`${part} must be used inside Sortable / SortableItem.`);
  return value;
}

export interface SortableProps<T> {
  value: T[];
  onValueChange: (next: T[]) => void;
  getId: (item: T) => UniqueIdentifier;
  /** 用名字宣讀每一次移動；沒給就只念位置。 */
  getLabel?: (item: T) => string;
  layout?: "list" | "grid";
  /** 螢幕閱讀器聽到的話，翻譯用。 */
  labels?: Partial<SortableLabels>;
  /** 移動選單要畫進去的容器。 */
  container?: HTMLElement | null;
  className?: string;
  children: React.ReactNode;
}

function Sortable<T>({
  value,
  onValueChange,
  getId,
  getLabel,
  layout = "list",
  labels: labelsProp,
  container,
  className,
  children,
}: SortableProps<T>) {
  const labels = { ...defaultSortableLabels, ...labelsProp };
  const ids = value.map(getId);
  const lastDrop = React.useRef(0);
  // dnd-kit numbers its ids with a module counter, which differs between server and client.
  const dndId = React.useId();
  const [status, setStatus] = React.useState("");
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const nameOf = (id: UniqueIdentifier) => {
    const item = value[ids.indexOf(id)];
    return item !== undefined && getLabel ? getLabel(item) : String(id);
  };
  const at = (id: UniqueIdentifier | undefined) => (id === undefined ? 0 : ids.indexOf(id) + 1);

  const announcements: Announcements = {
    onDragStart: ({ active }) => labels.pickedUp(nameOf(active.id), at(active.id), ids.length),
    onDragOver: ({ active, over }) => (over ? labels.moved(nameOf(active.id), at(over.id), ids.length) : undefined),
    onDragEnd: ({ active, over }) => labels.dropped(nameOf(active.id), at(over?.id ?? active.id), ids.length),
    onDragCancel: ({ active }) => labels.cancelled(nameOf(active.id)),
  };

  const reorder = (from: number, to: number) => onValueChange(arrayMove(value, from, to));

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    lastDrop.current = Date.now();
    if (over && active.id !== over.id) reorder(ids.indexOf(active.id), ids.indexOf(over.id));
  };

  const move = (id: UniqueIdentifier, by: -1 | 1) => {
    const from = ids.indexOf(id);
    const to = from + by;
    if (to < 0 || to >= ids.length) return;
    reorder(from, to);
    // The menu path has no drag for dnd-kit to announce, so it says the same thing itself.
    setStatus(labels.moved(nameOf(id), to + 1, ids.length));
  };

  return (
    <SortableCtx.Provider value={{ ids, layout, labels, container, lastDrop, move }}>
      <DndContext
        id={dndId}
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={onDragEnd}
        onDragCancel={() => (lastDrop.current = Date.now())}
        accessibility={{ announcements, screenReaderInstructions: { draggable: labels.instructions } }}
      >
        <SortableContext items={ids} strategy={layout === "grid" ? rectSortingStrategy : verticalListSortingStrategy}>
          <ul
            data-slot="sortable"
            data-layout={layout}
            className={cn(
              "flex list-none flex-col gap-1",
              layout === "grid" && "grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-2",
              className,
            )}
          >
            {children}
          </ul>
        </SortableContext>
      </DndContext>
      <span role="status" className="sr-only">
        {status}
      </span>
    </SortableCtx.Provider>
  );
}

function SortableItem({ id, className, children, ...props }: Omit<React.ComponentProps<"li">, "id"> & { id: UniqueIdentifier }) {
  const { ids, layout } = useCtx(SortableCtx, "SortableItem");
  const sortable = useSortable({ id });
  const { setNodeRef, transform, transition, isDragging } = sortable;
  return (
    <ItemCtx.Provider value={{ id, index: ids.indexOf(id), sortable }}>
      <li
        ref={setNodeRef}
        data-slot="sortable-item"
        data-dragging={isDragging || undefined}
        style={{
          // A list only slides; scaling a row to its neighbour's height would squash it.
          transform: layout === "grid" ? CSS.Transform.toString(transform) : CSS.Translate.toString(transform),
          transition,
        }}
        className={cn(
          "relative flex min-w-0 items-center gap-3 rounded-lg border border-(--ls-card-border) bg-(--ls-card-bg) py-2 pr-4 pl-2 shadow-[var(--ls-card-shadow)]",
          "data-[dragging]:z-10 data-[dragging]:shadow-e3",
          className,
        )}
        {...props}
      >
        {children}
      </li>
    </ItemCtx.Provider>
  );
}

function SortableHandle({ label, className }: { label: string; className?: string }) {
  const { ids, layout, labels, container, lastDrop, move } = useCtx(SortableCtx, "SortableHandle");
  const { id, index, sortable } = useCtx(ItemCtx, "SortableHandle");
  const { attributes, listeners, setActivatorNodeRef } = sortable;
  const [open, setOpen] = React.useState(false);
  const [back, forward] = layout === "grid" ? [labels.moveEarlier, labels.moveLater] : [labels.moveUp, labels.moveDown];

  return (
    <DropdownMenu open={open} onOpenChange={setOpen} modal={false}>
      <DropdownMenuTrigger asChild>
        <button
          ref={setActivatorNodeRef}
          type="button"
          data-slot="sortable-handle"
          {...attributes}
          aria-label={label}
          aria-haspopup="menu"
          // dnd-kit owns pointer-down and the keys; preventDefault keeps Radix from also opening the menu on them.
          onPointerDown={(event) => {
            listeners?.onPointerDown?.(event);
            event.preventDefault();
          }}
          onKeyDown={(event) => {
            listeners?.onKeyDown?.(event);
            if (event.key === "Enter" || event.key === " " || event.key === "ArrowDown") event.preventDefault();
          }}
          onClick={(event) => {
            // detail 0 is the click a keyboard Space makes, already a lift; a click right after a drop is the drop.
            if (event.detail === 0 || Date.now() - lastDrop.current < 300) return;
            setOpen(true);
          }}
          className={cn(
            "flex size-7 shrink-0 cursor-grab touch-none items-center justify-center rounded-xs text-(--sortable-handle-fg) transition-colors",
            "hover:bg-(--fill-subtle) hover:text-(--text-secondary) active:cursor-grabbing",
            "outline-none focus-visible:outline-2 focus-visible:outline-(--focus-outline)",
            className,
          )}
        >
          <GripVertical aria-hidden="true" className="size-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent container={container} align="start">
        <DropdownMenuItem disabled={index <= 0} onSelect={() => move(id, -1)}>
          {back}
        </DropdownMenuItem>
        <DropdownMenuItem disabled={index >= ids.length - 1} onSelect={() => move(id, 1)}>
          {forward}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function SortablePosition({
  format = (n) => n,
  className,
}: {
  /** 寫出號碼，例如 (n) => `Step ${n}`；沒給就只有數字。 */
  format?: (position: number) => React.ReactNode;
  className?: string;
}) {
  const { index } = useCtx(ItemCtx, "SortablePosition");
  return (
    <span data-slot="sortable-position" className={cn("min-w-5 shrink-0 text-[14px]/5 font-medium text-(--text-tertiary) tabular-nums", className)}>
      {format(index + 1)}
    </span>
  );
}

export { Sortable, SortableItem, SortableHandle, SortablePosition };
