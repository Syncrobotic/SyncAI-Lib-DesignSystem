"use client";

import * as React from "react";
import { Slot as SlotPrimitive } from "radix-ui";
import { ChevronRight, MoreHorizontal } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/registry/syncai/ui/dropdown-menu";

/* ---------------------------------------------------------------------------
 * Breadcrumb — follows the Figma "Breadcrumbs" spec (node 321:3705). A linear,
 * horizontal trail from the site root down to the current page: it orients
 * the user within the hierarchy and lets them jump back to any ancestor in
 * one click. The trailing crumb is the current page — plain text, not a link.
 *
 * Composed from primitives (mirrors shadcn's breadcrumb shape so consumers
 * can freely mix links, the current page, separators and a collapsed
 * ellipsis):
 *
 *   <Breadcrumb>
 *     <BreadcrumbList>
 *       <BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem>
 *       <BreadcrumbSeparator />
 *       <BreadcrumbItem><BreadcrumbEllipsis items={[...]} /></BreadcrumbItem>
 *       <BreadcrumbSeparator />
 *       <BreadcrumbItem><BreadcrumbLink href="/foundations">Foundations</BreadcrumbLink></BreadcrumbItem>
 *       <BreadcrumbSeparator />
 *       <BreadcrumbItem><BreadcrumbPage>Breadcrumbs</BreadcrumbPage></BreadcrumbItem>
 *     </BreadcrumbList>
 *   </Breadcrumb>
 *
 * `BreadcrumbSeparator` renders a chevron by default (Figma "02. Chevron");
 * pass `/` as children for the plain-slash look (Figma "01. Slash"). Leading
 * icons (e.g. a Home glyph) are composed as ordinary `BreadcrumbLink`
 * children rather than a dedicated prop, matching `Button`/`Tabs`.
 * `BreadcrumbEllipsis` stands in for one or more collapsed ancestors; give it
 * an `items` list to open a dropdown of the hidden crumbs, or omit it for a
 * purely decorative "…".
 * ------------------------------------------------------------------------- */

function Breadcrumb({ className, ...props }: React.ComponentProps<"nav">) {
  return <nav aria-label="breadcrumb" data-slot="breadcrumb" className={cn(className)} {...props} />;
}

function BreadcrumbList({ className, ...props }: React.ComponentProps<"ol">) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-1.5 font-sans text-sm wrap-break-word text-(--breadcrumb-link-fg)",
        className,
      )}
      {...props}
    />
  );
}

function BreadcrumbItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="breadcrumb-item" className={cn("inline-flex items-center gap-1.5", className)} {...props} />;
}

interface BreadcrumbLinkProps extends React.ComponentProps<"a"> {
  asChild?: boolean;
}

function BreadcrumbLink({ asChild, className, ...props }: BreadcrumbLinkProps) {
  const Comp = asChild ? SlotPrimitive.Root : "a";
  return (
    <Comp
      data-slot="breadcrumb-link"
      className={cn(
        // 218:478 draws hover as an underline as well as a colour; no
        // underline here by choice, so hover is the colour change alone. The
        // file has no pressed state for a crumb, so it borrows the one
        // Button's Link variant uses for the same job: light carries on down
        // the brand ramp, dark drops white's opacity. `not-active` keeps
        // hover from tying with it rather than trusting Tailwind's order.
        "inline-flex items-center gap-1.5 transition-colors [&_svg]:size-3.5 [&_svg]:shrink-0",
        "hover:not-active:text-(--breadcrumb-current-fg) active:text-(--breadcrumb-pressed-fg)",
        className,
      )}
      {...props}
    />
  );
}

function BreadcrumbPage({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-page"
      role="link"
      aria-disabled="true"
      aria-current="page"
      // 218:478's ACTIVE row draws the current crumb bold as well as
      // coloured. It stays regular here by choice: the colour alone already
      // separates it, and now that hover underlines, a hovered link and the
      // current crumb no longer read the same.
      className={cn("inline-flex items-center gap-1.5 font-normal text-(--breadcrumb-current-fg)", className)}
      {...props}
    />
  );
}

function BreadcrumbSeparator({ children, className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      // 檔案（321:3864）把分隔的箭頭畫成 8 —— 放在 14px 的麵包屑字旁邊太細，
      // 在實際頁面上幾乎看不出方向。收到 12，跟字的關係才讀得出來。
      className={cn("flex items-center text-(--breadcrumb-separator-fg) [&>svg]:size-3", className)}
      {...props}
    >
      {children ?? <ChevronRight />}
    </li>
  );
}

interface BreadcrumbEllipsisProps extends React.ComponentProps<"span"> {
  /** Hidden ancestor crumbs, revealed in a dropdown when provided. A crumb
   *  navigates by `href`, or by `onSelect` when the move happens in the app
   *  rather than the address bar — a client router, or a file browser whose
   *  whole trail is state. */
  items?: { label: string; href?: string; onSelect?: () => void }[];
  /** Where to portal the menu. Radix sends it to document.body by default, which
   *  escapes a scoped `.light`/`.dark` subtree and leaves the menu in the wrong
   *  palette — pass an element inside that subtree to keep it there. */
  container?: HTMLElement | null;
}

function BreadcrumbEllipsis({ items, container, className, ...props }: BreadcrumbEllipsisProps) {
  const trigger = (
    <span
      data-slot="breadcrumb-ellipsis"
      role={items?.length ? "button" : "presentation"}
      tabIndex={items?.length ? 0 : undefined}
      aria-hidden={items?.length ? undefined : "true"}
      className={cn(
        // 321:3814 — 32x20 at a 6 radius. rounded-md is 12 on this scale, so
        // the corner is stated outright.
        "flex h-5 w-8 items-center justify-center rounded-sm outline-none transition-colors",
        "bg-(--breadcrumb-ellipsis-bg) text-(--breadcrumb-ellipsis-fg)",
        items?.length && [
          "cursor-pointer hover:text-(--breadcrumb-current-fg) focus-visible:ring-2 focus-visible:ring-ring/50",
          // Radix marks the trigger while its menu is up. Dropdown's button
          // deepens its fill and border for exactly this, and the chip was the
          // one trigger that looked the same open as closed.
          "data-[state=open]:bg-(--breadcrumb-ellipsis-open-bg) data-[state=open]:text-(--breadcrumb-current-fg)",
        ],
        className,
      )}
      {...props}
    >
      <MoreHorizontal className="size-3" aria-hidden="true" />
      <span className="sr-only">More pages</span>
    </span>
  );

  if (!items?.length) return trigger;

  // The menu is the shared DropdownMenu, not a second copy of its styling:
  // this used to restate the popover surface, the item rows and the animations
  // inline, which is how it drifted out of step with the real menu.
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent align="start" container={container}>
        {items.map((it) => (
          <DropdownMenuItem
            key={it.label}
            onSelect={() => {
              if (it.onSelect) return it.onSelect();
              if (it.href) window.location.assign(it.href);
            }}
          >
            {it.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis };
