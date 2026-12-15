"use client";

import * as React from "react";
import { Avatar as AvatarPrimitive } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/**
 * Avatar — a person/entity portrait built on Radix Avatar, with an image
 * layer that falls back to initials (or a generic icon) while the image
 * loads or if it fails, in five sizes and two shapes, plus an optional
 * presence dot.
 *
 * The fallback tint and the ring/status-dot border are read from CSS custom
 * properties scoped per :root/.dark/.light (see globals.css) rather than
 * Tailwind's `dark:` variant — `dark:` matches *any* `.dark` ancestor
 * (including a globally dark <html>), which would leak dark colors into a
 * docs page's forced-light preview panel.
 */
/** Figma's icon fallback (1136:2073): a filled person on the avatar's own box. */
function UserSilhouette() {
  return (
    <svg viewBox="0 0 40 40" className="size-full" fill="currentColor" aria-hidden="true">
      <circle cx="20" cy="13.6" r="6.8" />
      <ellipse cx="20" cy="33.2" rx="13.6" ry="10.4" />
    </svg>
  );
}

const avatarVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center overflow-hidden bg-(--avatar-fallback-bg) font-sans font-bold text-(--avatar-fallback-fg) select-none",
  {
    variants: {
      size: {
        xs: "size-6 text-[10px]",
        sm: "size-8 text-[12px]",
        md: "size-10 text-[14px]",
        lg: "size-12 text-base",
        xl: "size-16 text-[24px]",
      },
      shape: {
        circle: "rounded-full",
        square: "rounded-sm",
      },
    },
    // 1130:299 tightens the xs square to a 4 radius; 8 would read as a circle.
    compoundVariants: [{ size: "xs", shape: "square", class: "rounded-xs" }],
    defaultVariants: { size: "md", shape: "circle" },
  },
);

const statusDotVariants = cva("absolute right-0 bottom-0 rounded-full border-2 border-(--avatar-ring-color)", {
  variants: {
    status: {
      online: "bg-(--avatar-status-online)",
      away: "bg-(--avatar-status-away)",
      busy: "bg-(--avatar-status-busy)",
      offline: "bg-(--avatar-status-offline)",
    },
    size: {
      xs: "size-2.5",
      sm: "size-3",
      md: "size-3.5",
      lg: "size-4",
      xl: "size-5",
    },
  },
  defaultVariants: { size: "md" },
});

type AvatarStatus = "online" | "away" | "busy" | "offline";
type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

export interface AvatarProps
  extends Omit<React.ComponentProps<typeof AvatarPrimitive.Root>, "children">,
    VariantProps<typeof avatarVariants> {
  /** Image source. Falls back to `initials`/`icon` while loading or on error. */
  src?: string;
  alt?: string;
  /** Plain-text fallback (e.g. initials, 1-2 characters). Rendered uppercase. */
  initials?: string;
  /** Icon fallback, used when no `initials` are supplied. Defaults to a generic user icon. */
  icon?: React.ReactNode;
  /** Presence indicator dot, positioned at the bottom-right edge. */
  status?: AvatarStatus;
  /** Forwarded to Radix `Avatar.Fallback` — delay (ms) before the fallback renders. */
  delayMs?: number;
}

function Avatar({
  className,
  size = "md",
  shape = "circle",
  src,
  alt = "",
  initials,
  icon,
  status,
  delayMs,
  style,
  ...props
}: AvatarProps) {
  return (
    <span
      data-slot="avatar"
      className={cn(
        "relative inline-flex shrink-0 align-middle",
        shape === "square" ? (size === "xs" ? "rounded-xs" : "rounded-sm") : "rounded-full",
        className,
      )}
      style={style}
    >
      <AvatarPrimitive.Root
        data-size={size}
        data-shape={shape}
        className={cn(avatarVariants({ size, shape }))}
        {...props}
      >
        {src ? <AvatarPrimitive.Image src={src} alt={alt} className="size-full object-cover" /> : null}
        <AvatarPrimitive.Fallback delayMs={delayMs} className="flex size-full items-center justify-center uppercase">
          {initials ? initials : (icon ?? <UserSilhouette />)}
        </AvatarPrimitive.Fallback>
      </AvatarPrimitive.Root>
      {status ? (
        <span
          data-slot="avatar-status"
          data-status={status}
          aria-hidden="true"
          className={cn(statusDotVariants({ status, size }))}
        />
      ) : null}
    </span>
  );
}

export interface AvatarGroupProps extends React.ComponentProps<"div"> {
  /** Maximum number of avatars to render before collapsing the rest into a "+N" overflow avatar. */
  max?: number;
  /** Size applied to the generated "+N" overflow avatar — should match the group's members. */
  size?: AvatarSize;
}

/** Overlapping stack of Avatars with an optional "+N" overflow avatar past `max`. */
function AvatarGroup({ children, max, size = "md", className, ...props }: AvatarGroupProps) {
  const items = React.Children.toArray(children) as React.ReactElement<AvatarProps>[];
  const visible = typeof max === "number" ? items.slice(0, max) : items;
  const overflow = typeof max === "number" ? items.length - visible.length : 0;

  return (
    <div data-slot="avatar-group" className={cn("flex items-center", className)} {...props}>
      {visible.map((child, index) =>
        React.cloneElement(child, {
          key: child.key ?? index,
          className: cn("ring-2 ring-(--avatar-ring-color)", index > 0 && "-ml-3", child.props.className),
          style: { zIndex: visible.length - index, ...child.props.style },
        }),
      )}
      {overflow > 0 ? (
        <Avatar
          size={size}
          initials={`+${overflow}`}
          className="-ml-3 ring-2 ring-(--avatar-ring-color) [--avatar-fallback-bg:var(--avatar-overflow-bg)] [--avatar-fallback-fg:var(--avatar-overflow-fg)] [&>span]:text-[12px]"
          style={{ zIndex: 0 }}
        />
      ) : null}
    </div>
  );
}

export { Avatar, AvatarGroup, avatarVariants };
