"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { NavigationMenu as NavigationMenuPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";
import { IconTile } from "@/registry/syncai/ui/icon-tile";
import { topBarLinkClass } from "@/registry/syncai/ui/top-bar";

// SyncAI Component Library › Navigation Menu — Trigger 2872:128, Link 2872:129,
// Card 2872:130. Built in code first and drawn into the library afterwards, out
// of parts that already had nodes. The top row is Top Bar's links
// (312:5206): the same grey, the brand at half on hover, bold brand when
// selected, so a menu dropped into a Top Bar matches its plain links. It
// leaves out the 2px rule under the selection, by request. The panel is Menu's surface; panel links take a menu row's wash; a
// card's icon is Icon Tile at sm in the muted tone, the tone that tile set
// aside for this.
//
// Panels open on click, not on hover: Radix opens on a 200ms hover and a
// click then toggles, so the click people make to open it shut it instead.
//
// For a site's top navigation only. App sections go in Sidebar, actions in a
// DropdownMenu. Every panel item is a link, and the current page is `active`.

const surfaceClass =
  "rounded-md border border-(--menu-surface-border) bg-(--menu-surface-bg) text-(--text-primary) shadow-[var(--menu-surface-shadow)] backdrop-blur-[var(--menu-surface-blur)]";

/** Top Bar's selection without its 2px rule: here bold brand alone marks it. */
const noRuleClass = "border-b-0 pb-0";

/** Radix runs its own hover handling only when the event is not cancelled. */
const noHover = (event: React.PointerEvent) => event.preventDefault();

/** Set inside a panel, so a link knows whether it is a panel row or a top-row link. */
const InPanel = React.createContext(false);

export interface NavigationMenuProps extends React.ComponentProps<typeof NavigationMenuPrimitive.Root> {
  /** 預設 true：所有面板共用一個框，換選單時框跟著內容改大小。false 時每個面板各自掛在自己的觸發鈕底下。 */
  viewport?: boolean;
}

function NavigationMenu({ className, children, viewport = true, ...props }: NavigationMenuProps) {
  return (
    <NavigationMenuPrimitive.Root
      data-slot="navigation-menu"
      data-viewport={viewport}
      className={cn("group/navigation-menu relative flex max-w-max flex-1 items-center justify-center", className)}
      {...props}
    >
      {children}
      {viewport ? <NavigationMenuViewport /> : null}
    </NavigationMenuPrimitive.Root>
  );
}

/** 24 between items, Top Bar's nav gap. */
function NavigationMenuList({ className, ...props }: React.ComponentProps<typeof NavigationMenuPrimitive.List>) {
  return (
    <NavigationMenuPrimitive.List
      data-slot="navigation-menu-list"
      className={cn("flex flex-1 list-none items-center justify-center gap-6", className)}
      {...props}
    />
  );
}

function NavigationMenuItem({ className, ...props }: React.ComponentProps<typeof NavigationMenuPrimitive.Item>) {
  return <NavigationMenuPrimitive.Item data-slot="navigation-menu-item" className={cn("relative", className)} {...props} />;
}

export interface NavigationMenuTriggerProps extends React.ComponentProps<typeof NavigationMenuPrimitive.Trigger> {
  /** 目前的頁面在這個面板裡。觸發鈕跟著畫成選中的樣子，面板關著也看得出人在哪一區。 */
  active?: boolean;
}

function NavigationMenuTrigger({ className, children, active, onPointerMove, onPointerLeave, ...props }: NavigationMenuTriggerProps) {
  return (
    <NavigationMenuPrimitive.Trigger
      data-slot="navigation-menu-trigger"
      data-active={active || undefined}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        noHover(event);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        noHover(event);
      }}
      className={cn(
        topBarLinkClass,
        noRuleClass,
        "group inline-flex cursor-pointer items-center gap-1",
        // 開著的時候停在 hover 色，指出面板是從哪裡出來的。
        "not-data-[active]:data-[state=open]:text-(--tbar-link-hover-fg)",
        "disabled:cursor-not-allowed disabled:text-(--text-disabled)",
        className,
      )}
      {...props}
    >
      {children}
      <ChevronDown
        aria-hidden
        className="size-4 shrink-0 transition-transform duration-200 group-data-[state=open]:rotate-180 motion-reduce:transition-none"
      />
    </NavigationMenuPrimitive.Trigger>
  );
}

function NavigationMenuContent({
  className,
  children,
  onPointerLeave,
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive.Content>) {
  return (
    <NavigationMenuPrimitive.Content
        data-slot="navigation-menu-content"
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          noHover(event);
        }}
        className={cn(
          "top-0 left-0 w-full p-2 md:absolute md:w-auto",
          "data-[motion^=from-]:animate-in data-[motion^=from-]:fade-in data-[motion^=to-]:animate-out data-[motion^=to-]:fade-out",
          // 不共用框時，面板自己就是那個浮起來的表面，掛在觸發鈕正下方 6 的地方。
          "group-data-[viewport=false]/navigation-menu:absolute group-data-[viewport=false]/navigation-menu:top-full group-data-[viewport=false]/navigation-menu:z-50 group-data-[viewport=false]/navigation-menu:mt-1.5 group-data-[viewport=false]/navigation-menu:w-max",
          "group-data-[viewport=false]/navigation-menu:data-[state=open]:animate-in group-data-[viewport=false]/navigation-menu:data-[state=open]:fade-in",
          "group-data-[viewport=false]/navigation-menu:rounded-md group-data-[viewport=false]/navigation-menu:border group-data-[viewport=false]/navigation-menu:border-(--menu-surface-border) group-data-[viewport=false]/navigation-menu:bg-(--menu-surface-bg) group-data-[viewport=false]/navigation-menu:shadow-[var(--menu-surface-shadow)] group-data-[viewport=false]/navigation-menu:backdrop-blur-[var(--menu-surface-blur)]",
          className,
        )}
        {...props}
      >
        {/* 包在 children 外面，不是 Content 外面：共用框時 Radix 把 children 搬進
            viewport 去畫，外層的 context 到不了那裡。 */}
        <InPanel.Provider value>{children}</InPanel.Provider>
      </NavigationMenuPrimitive.Content>
  );
}

/** The one shared panel. Radix measures whichever content is open and hands
 *  the size over as two variables, so moving between triggers resizes the
 *  frame instead of swapping one box for another. It opens and closes at
 *  once, without a fade: the content is a separate layer inside it, and
 *  Chrome paints a blurred frame fading in before that layer, so a fade
 *  showed an empty box first (and closing, an empty box last). */
function NavigationMenuViewport({ className, ...props }: React.ComponentProps<typeof NavigationMenuPrimitive.Viewport>) {
  return (
    <div className="absolute top-full left-0 isolate z-50 flex justify-center">
      <NavigationMenuPrimitive.Viewport
        data-slot="navigation-menu-viewport"
        className={cn(
          surfaceClass,
          "relative mt-1.5 h-(--radix-navigation-menu-viewport-height) w-full origin-top-left overflow-hidden md:w-(--radix-navigation-menu-viewport-width)",
          "transition-[width,height] duration-300 ease-standard motion-reduce:transition-none",
          className,
        )}
        {...props}
      />
    </div>
  );
}

/** In the top row, a Top Bar link. In a panel, 8 of padding on a radius 8
 *  and a menu row's wash on hover; the current page keeps the wash and goes
 *  brand. At least a control tall, so it grows with a denser hit target. */
function NavigationMenuLink({ className, ...props }: React.ComponentProps<typeof NavigationMenuPrimitive.Link>) {
  const inPanel = React.useContext(InPanel);
  return (
    <NavigationMenuPrimitive.Link
      data-slot="navigation-menu-link"
      className={cn(
        inPanel
          ? [
              "flex min-h-9 cursor-pointer flex-col justify-center gap-1 rounded-sm p-2 font-sans text-[14px]/5 text-(--text-primary) transition-colors",
              "hover:bg-(--menu-item-hover-bg) focus:bg-(--menu-item-hover-bg) data-[active]:bg-(--menu-item-hover-bg) data-[active]:text-(--tbar-link-active-fg)",
              "outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-(--focus-outline)",
              "[&_svg]:pointer-events-none [&_svg]:shrink-0",
            ]
          : [topBarLinkClass, noRuleClass, "inline-flex cursor-pointer"],
        className,
      )}
      {...props}
    />
  );
}

export interface NavigationMenuCardProps
  extends Omit<React.ComponentProps<typeof NavigationMenuPrimitive.Link>, "title"> {
  /** 左邊的圖示，放進 sm 的 muted Icon Tile。 */
  icon?: React.ReactNode;
  title: React.ReactNode;
  /** 標題底下一行說明。 */
  description?: React.ReactNode;
}

/** A panel link with an icon, a title and one line under it. */
function NavigationMenuCard({ icon, title, description, className, ...props }: NavigationMenuCardProps) {
  return (
    <NavigationMenuLink className={cn("flex-row items-start justify-start gap-3", className)} {...props}>
      {icon ? (
        <IconTile tone="muted" size="sm">
          {icon}
        </IconTile>
      ) : null}
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="font-medium">{title}</span>
        {description ? <span className="text-[12px]/4 text-(--text-secondary)">{description}</span> : null}
      </span>
    </NavigationMenuLink>
  );
}

/** A small notch under the open trigger, pointing at its panel. */
function NavigationMenuIndicator({ className, ...props }: React.ComponentProps<typeof NavigationMenuPrimitive.Indicator>) {
  return (
    <NavigationMenuPrimitive.Indicator
      data-slot="navigation-menu-indicator"
      className={cn(
        "top-full z-[1] flex h-1.5 items-end justify-center overflow-hidden data-[state=hidden]:animate-out data-[state=hidden]:fade-out data-[state=visible]:animate-in data-[state=visible]:fade-in",
        className,
      )}
      {...props}
    >
      <div className="relative top-[60%] size-2 rotate-45 rounded-tl-xs border border-(--menu-surface-border) bg-(--menu-surface-bg)" />
    </NavigationMenuPrimitive.Indicator>
  );
}

export {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuTrigger,
  NavigationMenuContent,
  NavigationMenuLink,
  NavigationMenuCard,
  NavigationMenuIndicator,
  NavigationMenuViewport,
};
