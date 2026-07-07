"use client";

import * as React from "react";
import { ChevronRight, Folder, FileText } from "lucide-react";

import { cn } from "@/lib/utils";
import { Checkbox } from "@/registry/syncai/ui/checkbox";

/* ---------------------------------------------------------------------------
 * TreeView — a vertical, recursively-nested hierarchy browser. Follows the
 * Figma "Tree View" spec (node 500:7936): a directory/file explorer that lets
 * users expand/collapse folders, scan a flat "text-only" hierarchy, or
 * multi-select nodes via checkboxes with parent/indeterminate propagation.
 *
 * `data` is a plain recursive tree — no registration step, no context
 * provider required by the consumer. Three independent knobs cover the three
 * Figma sections:
 *  - `showIcons` (+ `showSize`, defaults to the same value): folder/file
 *    glyphs and a trailing byte-size label ("01. Navigation Tree").
 *  - turning `showIcons` off renders a quieter, glyph-free hierarchy
 *    ("02. Text-only") — same expand/collapse + row highlight behavior.
 *  - `checkable`: renders a Checkbox per row ("03. Selectable Tree"). Folder
 *    checkboxes are *derived*, never stored directly — checked/unchecked/
 *    indeterminate is computed from each folder's descendant leaves, and
 *    toggling a folder cascades the same state to every descendant. This
 *    mirrors a standard file-tree multi-select (e.g. VS Code's explorer).
 *
 * `selectedId`/`defaultSelectedId` drives the "active" row highlight (tinted
 * background + left accent bar + bold primary label) independently of
 * `checkable` — in the Figma "Selectable Tree" panel, TreeView.tsx is both
 * the highlighted/active row *and* checked, which is why the two concepts
 * are decoupled here rather than folded into one "selection" model.
 *
 * Keyboard support follows the WAI-ARIA treeview pattern: ArrowUp/ArrowDown
 * move a roving tabindex across the currently *visible* rows, ArrowRight
 * expands a collapsed folder (or moves into its first child if already
 * open), ArrowLeft collapses an open folder (or moves focus to its parent),
 * Home/End jump to the first/last visible row, and Enter/Space activates the
 * row (selects it, or toggles its checkbox when `checkable`).
 *
 * Colors come from the shared --card/--border/--primary tokens plus a small
 * set of Tree-specific custom properties (see globals.css) for the parts
 * where the Figma export deviates from those generic tokens (the shell card
 * and the dark-mode selection tint), so TreeView automatically follows the
 * docs' forced-light/-dark `.light`/`.dark` preview-panel scoping.
 * ------------------------------------------------------------------------- */

export interface TreeViewNode {
  id: string;
  label: string;
  /** Controls the icon glyph when `showIcons` is set. Leaf nodes without `children` default to "file". */
  type?: "folder" | "file";
  /** Trailing byte-size label, shown only when `showIcons`/`showSize` are set (e.g. "8.1kb"). */
  size?: string;
  disabled?: boolean;
  children?: TreeViewNode[];
}

export interface TreeViewProps {
  data: TreeViewNode[];
  /** Renders a folder/file glyph per row. Defaults to true. */
  showIcons?: boolean;
  /** Renders the trailing byte-size label. Defaults to `showIcons`. */
  showSize?: boolean;
  /** Renders a tri-state Checkbox per row with parent/indeterminate propagation. Defaults to false. */
  checkable?: boolean;
  defaultExpandedIds?: string[];
  defaultSelectedId?: string;
  onSelectedIdChange?: (id: string | undefined) => void;
  defaultCheckedIds?: string[];
  onCheckedIdsChange?: (ids: string[]) => void;
  /** Wraps the tree in the rounded "file browser" shell shown in the Figma spec. Defaults to false. */
  bordered?: boolean;
  className?: string;
  "aria-label"?: string;
}

type CheckState = "checked" | "unchecked" | "indeterminate";

type FlatItem = {
  id: string;
  node: TreeViewNode;
  depth: number;
  parentId: string | undefined;
  hasChildren: boolean;
};

function hasChildren(node: TreeViewNode) {
  return !!node.children && node.children.length > 0;
}

function collectIds(node: TreeViewNode): string[] {
  const ids = [node.id];
  node.children?.forEach((child) => ids.push(...collectIds(child)));
  return ids;
}

function getCheckState(node: TreeViewNode, checked: Set<string>): CheckState {
  if (!hasChildren(node)) return checked.has(node.id) ? "checked" : "unchecked";
  const states = node.children!.map((child) => getCheckState(child, checked));
  if (states.every((state) => state === "checked")) return "checked";
  if (states.every((state) => state === "unchecked")) return "unchecked";
  return "indeterminate";
}

function buildFlatList(nodes: TreeViewNode[], expanded: Set<string>, depth = 0, parentId?: string): FlatItem[] {
  const items: FlatItem[] = [];
  for (const node of nodes) {
    const nodeHasChildren = hasChildren(node);
    items.push({ id: node.id, node, depth, parentId, hasChildren: nodeHasChildren });
    if (nodeHasChildren && expanded.has(node.id)) {
      items.push(...buildFlatList(node.children!, expanded, depth + 1, node.id));
    }
  }
  return items;
}

function TreeView({
  data,
  showIcons = true,
  showSize,
  checkable = false,
  defaultExpandedIds,
  defaultSelectedId,
  onSelectedIdChange,
  defaultCheckedIds,
  onCheckedIdsChange,
  bordered = false,
  className,
  "aria-label": ariaLabel = "樹狀檢視",
}: TreeViewProps) {
  const resolvedShowSize = showSize ?? showIcons;

  const [expandedIds, setExpandedIds] = React.useState(() => new Set(defaultExpandedIds ?? []));
  const [selectedId, setSelectedId] = React.useState(defaultSelectedId);
  const [checkedIds, setCheckedIds] = React.useState(() => new Set(defaultCheckedIds ?? []));

  const flatList = React.useMemo(() => buildFlatList(data, expandedIds), [data, expandedIds]);
  const [focusedId, setFocusedId] = React.useState<string | undefined>(
    selectedId ?? flatList[0]?.id,
  );

  const rowRefs = React.useRef(new Map<string, HTMLDivElement | null>());

  React.useEffect(() => {
    if (focusedId && document.activeElement !== rowRefs.current.get(focusedId)) {
      rowRefs.current.get(focusedId)?.focus();
    }
  }, [focusedId]);

  function toggleExpand(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function selectNode(id: string) {
    setSelectedId(id);
    onSelectedIdChange?.(id);
  }

  function toggleCheck(node: TreeViewNode) {
    setCheckedIds((prev) => {
      const shouldCheck = getCheckState(node, prev) !== "checked";
      const next = new Set(prev);
      collectIds(node).forEach((id) => (shouldCheck ? next.add(id) : next.delete(id)));
      onCheckedIdsChange?.(Array.from(next));
      return next;
    });
  }

  function activate(item: FlatItem) {
    if (item.node.disabled) return;
    if (checkable) toggleCheck(item.node);
    else selectNode(item.id);
    if (item.hasChildren) toggleExpand(item.id);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>, item: FlatItem) {
    const index = flatList.findIndex((entry) => entry.id === item.id);

    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        const next = flatList[index + 1];
        if (next) setFocusedId(next.id);
        break;
      }
      case "ArrowUp": {
        event.preventDefault();
        const prev = flatList[index - 1];
        if (prev) setFocusedId(prev.id);
        break;
      }
      case "ArrowRight": {
        event.preventDefault();
        if (!item.hasChildren) break;
        if (!expandedIds.has(item.id)) {
          toggleExpand(item.id);
        } else {
          const next = flatList[index + 1];
          if (next && next.depth > item.depth) setFocusedId(next.id);
        }
        break;
      }
      case "ArrowLeft": {
        event.preventDefault();
        if (item.hasChildren && expandedIds.has(item.id)) {
          toggleExpand(item.id);
        } else if (item.parentId) {
          setFocusedId(item.parentId);
        }
        break;
      }
      case "Home": {
        event.preventDefault();
        if (flatList[0]) setFocusedId(flatList[0].id);
        break;
      }
      case "End": {
        event.preventDefault();
        const last = flatList[flatList.length - 1];
        if (last) setFocusedId(last.id);
        break;
      }
      case "Enter":
      case " ": {
        event.preventDefault();
        activate(item);
        break;
      }
      default:
        break;
    }
  }

  return (
    <div
      role="tree"
      aria-label={ariaLabel}
      aria-multiselectable={checkable || undefined}
      data-slot="tree-view"
      className={cn(
        "flex w-full flex-col",
        bordered &&
          "overflow-hidden rounded-xl border border-(--tree-shell-border) bg-(--tree-shell-bg) py-3 shadow-e1",
        className,
      )}
    >
      {flatList.map((item) => {
        const { node, depth } = item;
        const isSelected = selectedId === item.id;
        const isFocused = focusedId === item.id;
        const checkState = checkable ? getCheckState(node, checkedIds) : undefined;
        const Icon = node.type === "folder" || item.hasChildren ? Folder : FileText;

        return (
          <div
            key={item.id}
            ref={(el) => {
              rowRefs.current.set(item.id, el);
            }}
            role="treeitem"
            aria-level={depth + 1}
            aria-expanded={item.hasChildren ? expandedIds.has(item.id) : undefined}
            aria-selected={!checkable ? isSelected : undefined}
            aria-checked={checkable ? checkState === "indeterminate" ? "mixed" : checkState === "checked" : undefined}
            aria-disabled={node.disabled || undefined}
            data-slot="tree-item"
            data-state={isSelected ? "selected" : undefined}
            tabIndex={isFocused ? 0 : -1}
            onFocus={() => setFocusedId(item.id)}
            onKeyDown={(event) => handleKeyDown(event, item)}
            onClick={() => activate(item)}
            style={{ paddingLeft: depth * 16 + 8 }}
            className={cn(
              "relative flex h-8 w-full items-center gap-2 pr-3 text-sm outline-none",
              "transition-colors duration-150 ease-out",
              node.disabled ? "cursor-not-allowed opacity-40" : "cursor-pointer",
              isSelected
                ? "bg-(--tree-selected-bg)"
                : !node.disabled && "hover:bg-muted/40",
              "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
            )}
          >
            {isSelected && (
              <span
                aria-hidden="true"
                data-slot="tree-item-accent"
                className="absolute inset-y-0 left-0 w-0.75 bg-(--tree-selected-accent)"
              />
            )}

            <span className="flex size-4 shrink-0 items-center justify-center">
              {item.hasChildren ? (
                <button
                  type="button"
                  tabIndex={-1}
                  aria-hidden="true"
                  onClick={(event) => {
                    event.stopPropagation();
                    toggleExpand(item.id);
                  }}
                  className="flex size-4 items-center justify-center rounded-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                  <ChevronRight
                    className={cn(
                      "size-3 transition-transform duration-150 ease-out",
                      expandedIds.has(item.id) && "rotate-90",
                    )}
                    aria-hidden="true"
                  />
                </button>
              ) : null}
            </span>

            {showIcons && <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />}

            {checkable && (
              <Checkbox
                checked={checkState === "indeterminate" ? "indeterminate" : checkState === "checked"}
                disabled={node.disabled}
                tabIndex={-1}
                onClick={(event) => event.stopPropagation()}
                onCheckedChange={() => toggleCheck(node)}
                aria-label={`選取 ${node.label}`}
              />
            )}

            <span
              className={cn(
                "min-w-0 flex-1 truncate",
                isSelected ? "font-bold text-primary" : "text-foreground",
              )}
            >
              {node.label}
            </span>

            {resolvedShowSize && node.size && (
              <span className="shrink-0 text-xs text-muted-foreground/70">{node.size}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export { TreeView };
