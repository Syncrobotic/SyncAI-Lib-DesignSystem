"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, Search } from "lucide-react";
import { Logo } from "@/components/home/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

const navLinks: { href: string; label: string; section?: string }[] = [
  { href: "/foundations", label: "Foundations", section: "/foundations" },
  { href: "/components/button", label: "Components", section: "/components" },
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
              const active = link.section !== undefined && pathname.startsWith(link.section);
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "font-sans text-base transition-colors",
                    active
                      ? "border-b-2 border-[#5347a8] pb-1.5 font-semibold text-[#5347a8]"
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
          {/* 688:8570 › 513:9666 — white on a hairline purple border with a 6px radius
              and a soft lift; the trailing controls are bare icon buttons. Width is
              240 by request, against the file's 312. */}
          <label className="relative hidden items-center sm:flex">
            <Search
              className="pointer-events-none absolute left-[12.75px] size-4 text-[#737685]"
              aria-hidden="true"
            />
            <input
              type="search"
              placeholder="輸入關鍵字..."
              className="h-[30px] w-[240px] rounded-[6px] border-[0.75px] border-[rgba(83,71,168,0.2)] bg-white pr-[12.75px] pl-[32.75px] font-sans text-[12px]/[18px] text-[#717171] shadow-[0_3px_4.5px_-3px_rgba(0,0,0,0.15)] outline-none placeholder:text-[#717171] focus-visible:ring-2 focus-visible:ring-ring/50"
            />
          </label>
          <ThemeToggle />
          <button
            type="button"
            aria-label="切換語言"
            className="inline-flex cursor-pointer items-center justify-center rounded-md p-2 text-[#605d7a] outline-none transition-colors hover:text-[#1e293b] focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <Globe className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
