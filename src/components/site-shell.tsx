"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string };
type NavGroup = { title: string; items: NavItem[] };

const navGroups: NavGroup[] = [
  {
    title: "Getting started",
    items: [{ href: "/", label: "Overview" }],
  },
  {
    title: "Design",
    items: [{ href: "/foundations", label: "Foundations" }],
  },
  {
    title: "Components",
    items: [{ href: "/components/button", label: "Button" }],
  },
];

function NavLink({ href, label }: NavItem) {
  const pathname = usePathname();
  const active = pathname === href;

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative rounded-md px-3 py-2 text-sm transition-colors",
        active
          ? "bg-accent font-medium text-accent-foreground"
          : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
      )}
    >
      {active && (
        <span className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-primary" />
      )}
      {label}
    </Link>
  );
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-20 border-b bg-background/70 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-e1">
              <span className="font-brand text-lg font-black leading-none">S</span>
            </span>
            <span className="font-brand text-xl font-black tracking-wide">SyncAI UI</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden rounded-full border bg-muted/50 px-2.5 py-0.5 text-xs font-medium text-muted-foreground sm:inline">
              v0.1.0
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl gap-10 px-6 py-10">
        <aside className="hidden w-52 shrink-0 md:block">
          <nav className="sticky top-24 flex flex-col gap-6">
            {navGroups.map((group) => (
              <div key={group.title} className="flex flex-col gap-1">
                <p className="px-3 pb-1 text-xs font-bold uppercase tracking-wider text-muted-foreground/70">
                  {group.title}
                </p>
                {group.items.map((item) => (
                  <NavLink key={item.href} {...item} />
                ))}
              </div>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
