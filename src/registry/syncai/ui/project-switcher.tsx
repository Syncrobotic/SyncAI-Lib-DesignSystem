"use client";

import * as React from "react";
import { ChevronsUpDown, LayoutList, Plus } from "lucide-react";

import { cn } from "@/lib/utils";
import { CommandPaletteSurface, type CommandPaletteGroupData } from "./command-palette";
import { Drawer, DrawerContent, DrawerTitle } from "./drawer";
import { IconTile } from "./icon-tile";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { useSidebarContext } from "./sidebar";

// Project Switcher — Figma 2918:447 (page "Project Switcher" 2918:2), drawn back from this code;
// its chevrons-up-down 2916:491 and layout-list 2916:501 were added to the icon library for it.
//
// The current project, and a searchable list to switch to another: recent
// first, then all of them or the server's matches, with View all and New
// project at the end. The list is Command Palette's surface in Popover's panel
// from 640 up, and in a bottom Drawer below that. On a Sidebar rail only the
// mark shows. Switching goes through `onSelect`; navigate in your router.

export interface SwitcherProject {
  id: string;
  name: string;
  /** One line under the name: the site, the plan, the owner. */
  detail?: string;
}

export interface ProjectSwitcherLabels {
  /** The trigger's name for assistive tech, read before the project's name. */
  trigger: string;
  search: string;
  recent: string;
  projects: string;
  /** Under Projects when nothing matches the search. */
  empty: string;
  viewAll: string;
  create: string;
  /** Beside the project the page shows. */
  current: string;
  /** Beside ↵ on the highlighted row. */
  open: string;
}

export const defaultProjectSwitcherLabels: ProjectSwitcherLabels = {
  trigger: "Switch project",
  search: "Search projects",
  recent: "Recent",
  projects: "Projects",
  empty: "No projects match",
  viewAll: "View all projects",
  create: "New project",
  current: "Current",
  open: "Open",
};

export interface ProjectSwitcherProps {
  /** The projects to list: all of them, or the server's matches for `search`. */
  projects: readonly SwitcherProject[];
  /** The project the page shows. It may be outside `projects`; it still names the trigger. */
  current?: SwitcherProject | null;
  /** Most recent first. Shown above the list while nothing is typed. */
  recent?: readonly SwitcherProject[];
  onSelect: (project: SwitcherProject) => void;
  /** With `onSearchChange`, the server searches: the list shows `projects` as given and filters nothing itself. */
  search?: string;
  onSearchChange?: (search: string) => void;
  /** A server search is under way. */
  loading?: boolean;
  /** Shows New project at the end. Leave out for a viewer who may not create one. */
  onCreate?: () => void;
  /** Shows View all at the end. */
  onViewAll?: () => void;
  /** The mark before a name, such as a logo. Defaults to the first letter on a tile. */
  mark?: (project: SwitcherProject) => React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultOpen?: boolean;
  labels?: Partial<ProjectSwitcherLabels>;
  /** Portal mount node for the panel. */
  container?: HTMLElement | null;
  className?: string;
}

function LetterMark({ project }: { project: SwitcherProject }) {
  return (
    <IconTile size="sm" aria-hidden="true" className="font-sans text-[14px] font-bold">
      {Array.from(project.name)[0]?.toUpperCase()}
    </IconTile>
  );
}

const wideQuery = "(min-width: 640px)";
function useWide() {
  return React.useSyncExternalStore(
    (onChange) => {
      if (typeof window.matchMedia !== "function") return () => {};
      const media = window.matchMedia(wideQuery);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    () => typeof window.matchMedia !== "function" || window.matchMedia(wideQuery).matches,
    () => true,
  );
}

function matches(project: SwitcherProject, query: string) {
  const q = query.trim().toLowerCase();
  return !q || project.name.toLowerCase().includes(q) || (project.detail?.toLowerCase().includes(q) ?? false);
}

function ProjectSwitcher({
  projects,
  current = null,
  recent = [],
  onSelect,
  search,
  onSearchChange,
  loading = false,
  onCreate,
  onViewAll,
  mark,
  open: openProp,
  onOpenChange,
  defaultOpen = false,
  labels: labelsProp,
  container,
  className,
}: ProjectSwitcherProps) {
  const labels = { ...defaultProjectSwitcherLabels, ...labelsProp };
  const { collapsed } = useSidebarContext();
  const wide = useWide();
  const [innerOpen, setInnerOpen] = React.useState(defaultOpen);
  const open = openProp ?? innerOpen;
  const [innerQuery, setInnerQuery] = React.useState("");
  const serverSearch = onSearchChange !== undefined;
  const query = serverSearch ? (search ?? "") : innerQuery;

  const setOpen = (next: boolean) => {
    if (openProp === undefined) setInnerOpen(next);
    onOpenChange?.(next);
    if (!next && !serverSearch) setInnerQuery("");
  };

  const markOf = (project: SwitcherProject) => (mark ? mark(project) : <LetterMark project={project} />);
  const item = (project: SwitcherProject, group: string) => ({
    value: `${group}:${project.id}`,
    label: project.name,
    description: project.detail,
    leading: <span className="flex shrink-0">{markOf(project)}</span>,
    shortcut: project.id === current?.id ? labels.current : undefined,
    onSelect: () => onSelect(project),
  });

  const listed = serverSearch ? projects : projects.filter((p) => matches(p, query));
  const actions = [
    onViewAll && { value: "view-all", label: labels.viewAll, icon: LayoutList, onSelect: onViewAll },
    onCreate && { value: "create", label: labels.create, icon: Plus, onSelect: onCreate },
  ].filter((a) => !!a);
  const groups: CommandPaletteGroupData[] = [
    ...(!query && recent.length ? [{ heading: labels.recent, items: recent.map((p) => item(p, "recent")) }] : []),
    {
      heading: listed.length ? labels.projects : labels.empty,
      items: listed.map((p) => item(p, "project")),
    },
    ...(actions.length ? [{ heading: "", items: actions }] : []),
  ];

  const surface = (
    <CommandPaletteSurface
      groups={groups}
      query={query}
      onQueryChange={serverSearch ? onSearchChange : setInnerQuery}
      loading={loading}
      placeholder={labels.search}
      emptyMessage={labels.empty}
      searchShortcut={null}
      showFooter={false}
      openLabel={labels.open}
      listMaxHeight={wide ? 360 : undefined}
      onRun={() => setOpen(false)}
      className="max-w-none rounded-none border-0 bg-transparent shadow-none"
    />
  );

  const trigger = (
    <button
      type="button"
      aria-label={current ? `${labels.trigger}: ${current.name}` : labels.trigger}
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={wide ? undefined : () => setOpen(true)}
      data-slot="project-switcher"
      className={cn(
        "flex min-h-11 min-w-0 items-center gap-2 rounded-sm text-left font-sans transition-colors hover:bg-(--bg-inset)",
        "outline-2 outline-offset-2 outline-transparent focus-visible:outline-(--focus-outline)",
        collapsed ? "justify-center p-1" : "w-full p-1.5",
        className,
      )}
    >
      {current ? markOf(current) : null}
      {collapsed ? null : (
        <>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-[14px]/[20px] font-bold text-(--text-primary)">
              {current?.name ?? labels.trigger}
            </span>
            {current?.detail ? (
              <span className="truncate text-[12px]/[16px] text-(--text-secondary)">{current.detail}</span>
            ) : null}
          </span>
          <ChevronsUpDown aria-hidden="true" className="size-4 shrink-0 text-(--text-secondary)" />
        </>
      )}
    </button>
  );

  if (!wide) {
    return (
      <>
        {trigger}
        <Drawer open={open} onOpenChange={setOpen}>
          <DrawerContent side="bottom" size="lg" container={container} showClose={false}
            aria-describedby={undefined}
            className="p-2"
          >
            <DrawerTitle className="sr-only">{labels.projects}</DrawerTitle>
            {surface}
          </DrawerContent>
        </Drawer>
      </>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        container={container}
        align="start"
        side={collapsed ? "right" : "bottom"}
        aria-label={labels.projects}
        className="w-80 p-0"
      >
        {surface}
      </PopoverContent>
    </Popover>
  );
}

export { ProjectSwitcher };
