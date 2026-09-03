"use client";

import * as React from "react";
import { Slot as SlotPrimitive, DropdownMenu as DropdownMenuPrimitive } from "radix-ui";
import { ChevronRight, MoreHorizontal } from "lucide-react";

import { cn } from "@/lib/utils";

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
        "inline-flex items-center gap-1.5 transition-colors hover:text-(--breadcrumb-current-fg) [&_svg]:size-3.5 [&_svg]:shrink-0",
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
      className={cn("flex items-center text-(--breadcrumb-separator-fg) [&>svg]:size-3.5", className)}
      {...props}
    >
      {children ?? <ChevronRight />}
    </li>
  );
}

interface BreadcrumbEllipsisProps extends React.ComponentProps<"span"> {
  /** Hidden ancestor crumbs, revealed in a dropdown when provided. */
  items?: { label: string; href?: string }[];
}

function BreadcrumbEllipsis({ items, className, ...props }: BreadcrumbEllipsisProps) {
  const trigger = (
    <span
      data-slot="breadcrumb-ellipsis"
      role={items?.length ? "button" : "presentation"}
      tabIndex={items?.length ? 0 : undefined}
      aria-hidden={items?.length ? undefined : "true"}
      className={cn(
        "flex h-5 w-8 items-center justify-center rounded-md bg-(--breadcrumb-ellipsis-bg) text-(--breadcrumb-link-fg) outline-none transition-colors",
        items?.length &&
          "cursor-pointer hover:text-(--breadcrumb-current-fg) focus-visible:ring-2 focus-visible:ring-ring/50",
        className,
      )}
      {...props}
    >
      <MoreHorizontal className="size-3" aria-hidden="true" />
      <span className="sr-only">More pages</span>
    </span>
  );

  if (!items?.length) return trigger;

  return (
    <DropdownMenuPrimitive.Root>
      <DropdownMenuPrimitive.Trigger asChild>{trigger}</DropdownMenuPrimitive.Trigger>
      <DropdownMenuPrimitive.Portal>
        <DropdownMenuPrimitive.Content
          align="start"
          sideOffset={6}
          className="z-50 min-w-32 rounded-md border border-input bg-popover p-1 text-popover-foreground shadow-e2 outline-none data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95"
        >
          {items.map((it) => (
            <DropdownMenuPrimitive.Item
              key={it.label}
              className="flex cursor-pointer items-center rounded-sm px-2 py-1.5 font-sans text-sm outline-none select-none hover:bg-accent hover:text-accent-foreground data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground"
              onSelect={() => {
                if (it.href) window.location.assign(it.href);
              }}
            >
              {it.label}
            </DropdownMenuPrimitive.Item>
          ))}
        </DropdownMenuPrimitive.Content>
      </DropdownMenuPrimitive.Portal>
    </DropdownMenuPrimitive.Root>
  );
}

export { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis };
