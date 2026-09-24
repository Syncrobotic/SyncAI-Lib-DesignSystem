"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Blocks,
  SlidersHorizontal,
  Table2,
  Compass,
  Layers,
  GitFork,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

type ComponentItem = { label: string; slug: string; ready?: boolean };
type ComponentGroup = {
  key: string;
  label: string;
  icon: typeof Blocks;
  items: ComponentItem[];
};

function slugify(label: string) {
  return label
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/\//g, "-");
}

function item(label: string, ready = false): ComponentItem {
  return { label, slug: slugify(label), ready };
}

const groups: ComponentGroup[] = [
  {
    key: "basic",
    label: "基礎元素",
    icon: Blocks,
    items: [
      item("Button", true),
      item("Badge", true),
      item("Chip", true),
      item("Divider", true),
      item("Skeleton", true),
      item("Avatar", true),
    ],
  },
  {
    key: "forms",
    label: "表單輸入",
    icon: SlidersHorizontal,
    items: [
      item("Input", true),
      item("Select", true),
      item("Combobox", true),
      item("Checkbox", true),
      item("Radio", true),
      item("Switch", true),
      item("Slider", true),
      item("DatePicker", true),
      item("File Upload", true),
    ],
  },
  {
    key: "data",
    label: "資料展示",
    icon: Table2,
    items: [
      item("Table", true),
      item("Data Grid", true),
      item("List", true),
      item("Card", true),
      item("Description List", true),
      item("Accordion", true),
      item("Chart", true),
      item("Statistic", true),
      item("Timeline", true),
      item("Tree View", true),
      item("Empty State", true),
      item("Progress", true),
    ],
  },
  {
    key: "navigation",
    label: "導航",
    icon: Compass,
    items: [
      item("Tabs", true),
      item("Breadcrumbs", true),
      item("Pagination", true),
      item("Stepper", true),
      item("Sidebar", true),
      item("Dropdown", true),
      item("Menu", true),
      item("Anchor Nav", true),
    ],
  },
  {
    key: "overlay",
    label: "反饋",
    icon: Layers,
    items: [
      item("Dialog", true),
      item("Popover", true),
      item("Tooltip", true),
      item("Toast", true),
      item("Drawer", true),
      item("Inline Alert", true),
      item("Command Palette", true),
      item("Spinner", true),
    ],
  },
];

export function ComponentsSidebar() {
  const pathname = usePathname();
  const asideRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    // keep legacy behaviour for dynamic pages, but Foundations-style uses CSS sticky
    const aside = asideRef.current;
    if (!aside) return;
    // Nothing else required; CSS handles sticky behaviour similar to FoundationsSidebar
  }, []);

  const anyActive = groups.some((g) => g.items.some((it) => pathname === `/components/${it.slug}`));

  return (
    <aside ref={asideRef} className="hidden h-[calc(100dvh-4rem)] w-64 shrink-0 overflow-y-auto border-r border-(--fc-hairline) bg-white lg:fixed lg:top-16 lg:left-0 lg:block lg:z-20">
      <div className="flex min-h-full flex-col">
        <div className="flex flex-col items-start gap-1 px-6 pb-8 pt-10">
          <h2 className="font-ui text-lg font-bold text-(--fc-sidebar-heading)">Components</h2>
          <p className="font-ui text-xs text-(--fc-nav-muted) opacity-60">v1.0.4-alpha</p>
        </div>

        <nav className="flex flex-col gap-1 px-4">
          {groups.map((group) => {
            const groupActive = group.items.some((it) => pathname === `/components/${it.slug}`);
            const isOpen = groupActive || (!anyActive && group.key === "basic");
            const summaryColorClass = isOpen ? 'text-[#5347A8] font-bold' : 'text-[#605D7A] font-normal hover:text-[#5347A8]';
            return (
              <details key={group.key} className="group mb-2" open={isOpen}>
                <summary
                  className={`flex h-9 cursor-pointer list-none items-center justify-between rounded px-3 py-2 font-ui text-sm transition-colors [&::-webkit-details-marker]:hidden ${summaryColorClass}`}
                >
                  <span className="flex items-center gap-4">
                    <group.icon className="size-5 text-current" aria-hidden="true" />
                    {group.label}
                  </span>
                  <ChevronDown
                    className="size-3 shrink-0 transition-transform group-open:rotate-180 text-current"
                    aria-hidden="true"
                  />
                </summary>
                <div className="flex flex-col gap-1 border-l border-(--neutral-100) py-1 pl-[17px]">
                  {group.items.map((it) => {
                    const href = `/components/${it.slug}`;
                    const active = pathname === href;
                    return (
                      <Link
                        key={it.slug}
                        href={href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex h-[30px] items-center rounded-r border-l-4 px-3 font-ui text-xs transition-colors",
                          active
                            ? "border-primary bg-primary/5 font-bold text-primary"
                            : "border-transparent text-(--neutral-400) hover:bg-muted/40 hover:text-foreground",
                          !it.ready && !active && "opacity-70",
                        )}
                      >
                        {it.label}
                      </Link>
                    );
                  })}
                </div>
              </details>
            );
          })}
        </nav>

        <div className="mt-auto p-6">
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2 rounded-xs border border-(--fc-hairline) bg-[#f5f4fa] py-2 font-ui text-xs font-bold uppercase tracking-[1.2px] text-primary transition-colors hover:bg-white"
          >
            <GitFork className="size-3.5" aria-hidden="true" />
            View GitHub
          </a>
        </div>
      </div>
    </aside>
  );
}

