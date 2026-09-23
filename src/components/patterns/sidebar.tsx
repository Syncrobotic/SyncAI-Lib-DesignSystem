"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GitFork } from "lucide-react";
import { PATTERN_PAGES } from "@/components/patterns/patterns";
import { cn } from "@/lib/utils";

/** The same flat rail Foundations has: one row per page, icon and name, no
 *  sub-levels. What is inside a page is the page's own business. */
export function PatternsSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 shrink-0 self-stretch border-r border-(--fc-hairline) bg-(--bg-surface) lg:z-20 lg:block">
      <div className="sticky top-16 flex h-[min(calc(100dvh-4rem),100%)] flex-col overflow-y-auto">
        <div className="flex flex-col items-start gap-1 px-6 pt-10 pb-8">
          <h2 className="font-sans text-lg font-bold text-(--fc-sidebar-heading)">Patterns</h2>
          <p className="font-sans text-xs text-(--fc-nav-muted) opacity-60">v1.0.4-alpha</p>
        </div>

        <nav className="flex flex-col gap-1 px-4">
          {PATTERN_PAGES.map(({ slug, label, icon: Icon, ready }) => {
            const href = `/patterns/${slug}`;
            const active = pathname === href;
            const className = cn(
              "flex items-center gap-4 rounded-r border-l-4 py-2 pr-3 pl-4 font-sans text-sm transition-colors",
              active
                ? "border-primary bg-primary/5 font-bold text-primary"
                : "border-transparent text-[color:var(--sb-nested-fg,var(--sb-item-fg))]",
              ready && !active && "hover:bg-(--sb-item-bg) hover:text-(--sb-item-active-fg)",
              // Listed so the shape of the section is visible, but not a route yet.
              !ready && "cursor-default opacity-45",
            );

            return ready ? (
              <Link key={slug} href={href} aria-current={active ? "page" : undefined} className={className}>
                <Icon className="size-5" aria-hidden="true" />
                {label}
              </Link>
            ) : (
              <span key={slug} className={className} aria-disabled="true">
                <Icon className="size-5" aria-hidden="true" />
                {label}
              </span>
            );
          })}
        </nav>

        <div className="mt-auto p-6">
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2 rounded-xs border border-(--fc-hairline) bg-[var(--fc-page-bg)] py-2 font-sans text-xs font-bold tracking-[1.2px] text-primary transition-colors hover:bg-(--bg-surface)"
          >
            <GitFork className="size-3.5" aria-hidden="true" />
            View GitHub
          </a>
        </div>
      </div>
    </aside>
  );
}
