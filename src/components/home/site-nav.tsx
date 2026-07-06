"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Grid2x2, Search } from "lucide-react";
import { Logo } from "@/components/home/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/foundations", label: "Foundations" },
  { href: "/components/button", label: "Components" },
  { href: "#", label: "Patterns" },
  { href: "#", label: "Templates" },
];

export function SiteNav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-[rgba(83,71,168,0.1)] bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-6 sm:px-12">
        <div className="flex items-center gap-10">
          <Link href="/" aria-label="SYNCROBOTIC home">
            <Logo variant="nav" />
          </Link>
          <nav className="hidden items-center gap-8 lg:flex">
            {navLinks.map((link) => {
              const active = link.href !== "#" && pathname.startsWith(link.href);
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "font-ui text-base transition-colors",
                    active
                      ? "border-b-2 border-primary pb-1.5 font-semibold text-[#1a1633]"
                      : "text-[#605d7a] hover:text-[#1e293b]",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <label className="relative hidden items-center sm:flex">
            <Search
              className="pointer-events-none absolute left-3 size-3.5 text-[rgba(96,93,122,0.6)]"
              aria-hidden="true"
            />
            <input
              type="search"
              placeholder="Search docs..."
              className="font-ui h-9 w-64 rounded-lg border border-[rgba(83,71,168,0.1)] bg-[#f5f4fa] pl-9 pr-3 text-xs text-[#605d7a] placeholder:text-[rgba(96,93,122,0.5)] outline-none focus-visible:ring-2 focus-visible:ring-[#5347a8]/40"
            />
          </label>
          <ThemeToggle />
          <button
            type="button"
            aria-label="Apps"
            className="inline-flex size-9 items-center justify-center rounded-lg text-[#605d7a] transition-colors hover:bg-[#f5f4fa] hover:text-[#1e293b]"
          >
            <Grid2x2 className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
