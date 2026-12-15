"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Logo } from "@/components/home/logo";
import { MobileMenu } from "@/components/site/mobile-menu";
import { SITE_NAV_LINKS } from "@/components/site/nav-links";
import { SiteSearch } from "@/components/site/site-search";
import {
  TopBar,
  TopBarGroup,
  TopBarIconButton,
  TopBarLink,
  TopBarNav,
} from "@/registry/syncai/ui/top-bar";

/* The site's own header, wearing the Top Bar component rather than a private
 * copy of it: the shell, the links and the icon controls all come from
 * /components/top-bar, so a change there reaches the chrome too. What stays
 * the header's own is its content — these four destinations, the search, the
 * language control and the theme toggle.
 *
 * Two overrides on the shell, both because this is a real header rather than
 * the file's floating specimen: it sticks to the top with only its bottom edge
 * drawn, and its side padding is dropped so the row inside can hold the site's
 * own 1600 measure. */

function ThemeControl() {
  const { resolvedTheme, setTheme } = useTheme();
  // The server can't know the stored theme, so render the light state until
  // hydrated; reading it on the first client render breaks hydration.
  const hydrated = useSyncExternalStore(() => () => {}, () => true, () => false);
  const dark = hydrated && resolvedTheme === "dark";

  return (
    <TopBarIconButton
      aria-label={dark ? "切換為淺色" : "切換為深色"}
      aria-pressed={dark}
      onClick={() => setTheme(dark ? "light" : "dark")}
    >
      {dark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </TopBarIconButton>
  );
}

export function SiteNav() {
  const pathname = usePathname();

  return (
    <TopBar
      size="md"
      surface="glass"
      className="sticky top-0 z-30 rounded-none border-x-0 border-t-0 px-0"
    >
      <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-6 px-6 sm:px-12">
        <TopBarGroup className="gap-4 lg:gap-10">
          <MobileMenu />
          <Link href="/" aria-label="SYNCROBOTIC home">
            <Logo variant="nav" />
          </Link>
          <TopBarNav aria-label="主要導覽" className="hidden lg:flex">
            {SITE_NAV_LINKS.map((link) => {
              const active = pathname.startsWith(link.section);
              return (
                <TopBarLink key={link.label} asChild active={active}>
                  <Link href={link.href} aria-current={active ? "page" : undefined}>
                    {link.label}
                  </Link>
                </TopBarLink>
              );
            })}
          </TopBarNav>
        </TopBarGroup>

        <TopBarGroup>
          {/* The header used to carry a field of its own, open at all times
              (688:8570 › 513:9666, 240 wide by request). It opens on the
              magnifier now, like every bar on the Top Bar page: the field
              sweeps out over the middle of the header, where there is nothing
              to move out of its way. */}
          <SiteSearch className="hidden sm:flex" />
          <ThemeControl />
          <TopBarIconButton aria-label="切換語言">
            <Globe aria-hidden="true" />
          </TopBarIconButton>
        </TopBarGroup>
      </div>
    </TopBar>
  );
}
