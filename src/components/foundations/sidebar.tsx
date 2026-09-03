"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Accessibility,
  Grid3x3,
  Layers,
  Palette,
  Ruler,
  Sparkles,
  SquareStack,
  Type,
  GitFork,
  Hash,
} from "lucide-react";
import { cn } from "@/lib/utils";

const topics = [
  { href: "/foundations/color", label: "Color", icon: Palette },
  { href: "/foundations/typography", label: "Typography", icon: Type },
  { href: "/foundations/spacing", label: "Spacing", icon: Ruler },
  { href: "/foundations/radius", label: "Radius", icon: SquareStack },
  { href: "/foundations/elevation", label: "Elevation", icon: Layers },
  { href: "/foundations/motion", label: "Motion", icon: Sparkles },
  { href: "/foundations/z-index", label: "Z-index", icon: Hash },
  { href: "/foundations/breakpoints", label: "Breakpoints", icon: Grid3x3 },
  { href: "/foundations/accessibility", label: "Accessibility", icon: Accessibility },
] as const;

export function FoundationsSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden h-[calc(100dvh-4rem)] w-64 shrink-0 overflow-y-auto border-r border-(--fc-hairline) bg-white lg:fixed lg:top-16 lg:left-0 lg:block lg:z-20">
      <div className="flex min-h-full flex-col">
        <div className="flex flex-col items-start gap-1 px-6 pb-8 pt-10">
          <h2 className="font-sans text-lg font-bold text-(--fc-sidebar-heading)">Foundations</h2>
          <p className="font-sans text-xs text-(--fc-nav-muted) opacity-60">v1.0.4-alpha</p>
        </div>

        <nav className="flex flex-col gap-1 px-4">
          {topics.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-4 rounded-r border-l-4 py-2 pl-4 pr-3 font-sans text-sm transition-colors",
                  active
                    ? "border-primary bg-primary/5 font-bold text-primary"
                    : "border-transparent text-(--fc-nav-muted) hover:bg-muted/40 hover:text-foreground",
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto p-6">
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2 rounded-xs border border-(--fc-hairline) bg-[#f5f4fa] py-2 font-sans text-xs font-bold uppercase tracking-[1.2px] text-primary transition-colors hover:bg-white"
          >
            <GitFork className="size-3.5" aria-hidden="true" />
            View GitHub
          </a>
        </div>
      </div>
    </aside>
  );
}
