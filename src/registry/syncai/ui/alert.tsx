import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { CircleCheck, CircleX, Info, Megaphone, TriangleAlert, X, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Alert — an inline, non-blocking status banner that lives *inside* page
 * content (form validation, page-level notices, section callouts) rather
 * than floating above it. There is no dedicated "Inline Alert" frame in the
 * Figma file (the design file's top-level component frames were scanned —
 * no "Alert"/"Inline" frame exists, including alongside the neighboring
 * Toast frame, node 325:4387) — this is an on-brand component built to be
 * consistent with the rest of the system, reusing Toast's semantic status
 * palette split (a vivid variant color for the title/icon, a shared muted
 * tone for the description) but as an *opaque* tinted-and-bordered banner
 * instead of Toast's translucent floating overlay, since Alert sits flush
 * against the page's own background.
 *
 * `variant` controls the semantic status (info/success/warning/error) plus
 * a `neutral` variant for non-semantic, purely informational banners.
 * `tone` controls solid vs. soft: `soft` (default) is a tinted background
 * with vivid-on-tint text — the everyday inline-banner look; `solid` is a
 * fully filled, high-contrast surface for higher-emphasis callouts.
 *
 * Colors come from CSS custom properties scoped per :root/.dark/.light
 * (see globals.css) rather than Tailwind's `dark:` variant — `dark:`
 * matches *any* `.dark` ancestor (including a globally dark <html>), which
 * would leak dark colors into a docs page's forced-light preview panel.
 * The same reasoning as Badge/Toast above.
 * ------------------------------------------------------------------------- */

type AlertVariant = "info" | "success" | "warning" | "error" | "neutral";
type AlertTone = "solid" | "soft";

const AlertContext = React.createContext<{ variant: AlertVariant; tone: AlertTone }>({
  variant: "info",
  tone: "soft",
});

const alertVariants = cva("relative flex w-full items-start gap-3 rounded-lg border p-4 font-sans", {
  variants: {
    variant: {
      info: "",
      success: "",
      warning: "",
      error: "",
      neutral: "",
    },
    tone: {
      solid: "border-transparent",
      soft: "",
    },
  },
  compoundVariants: [
    // Soft tone — tinted background + matching hairline border, vivid text
    // color supplied to children via context (see `softFg` below).
    { variant: "info", tone: "soft", className: "bg-(--alert-info-bg) border-(--alert-info-border)" },
    { variant: "success", tone: "soft", className: "bg-(--alert-success-bg) border-(--alert-success-border)" },
    { variant: "warning", tone: "soft", className: "bg-(--alert-warning-bg) border-(--alert-warning-border)" },
    { variant: "error", tone: "soft", className: "bg-(--alert-error-bg) border-(--alert-error-border)" },
    { variant: "neutral", tone: "soft", className: "bg-(--alert-neutral-bg) border-(--alert-neutral-border)" },

    // Solid tone — filled background, high-contrast text (mirrors Badge's
    // solid tone: warning keeps a dark foreground for contrast against its
    // gold fill, everything else goes white).
    { variant: "info", tone: "solid", className: "bg-(--color-info) text-white" },
    { variant: "success", tone: "solid", className: "bg-(--color-success) text-white" },
    { variant: "warning", tone: "solid", className: "bg-(--color-warning) text-[#2b2110]" },
    { variant: "error", tone: "solid", className: "bg-(--destructive) text-(--destructive-foreground)" },
    { variant: "neutral", tone: "solid", className: "bg-(--neutral-700) text-white" },
  ],
  defaultVariants: { variant: "info", tone: "soft" },
});

export interface AlertProps extends React.ComponentProps<"div">, VariantProps<typeof alertVariants> {}

function Alert({ className, variant = "info", tone = "soft", role = "alert", children, ...props }: AlertProps) {
  return (
    <div
      data-slot="alert"
      data-variant={variant}
      data-tone={tone}
      role={role}
      className={cn(alertVariants({ variant, tone }), className)}
      {...props}
    >
      <AlertContext.Provider value={{ variant: variant ?? "info", tone: tone ?? "soft" }}>
        {children}
      </AlertContext.Provider>
    </div>
  );
}

const statusIcon: Record<AlertVariant, LucideIcon> = {
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  error: CircleX,
  neutral: Megaphone,
};

// Shared soft-tone foreground per variant — reused by both AlertIcon and
// AlertTitle so the glyph and heading always read as the same vivid hue.
const softFg: Record<AlertVariant, string> = {
  info: "text-(--alert-info-fg)",
  success: "text-(--alert-success-fg)",
  warning: "text-(--alert-warning-fg)",
  error: "text-(--alert-error-fg)",
  neutral: "text-(--alert-neutral-fg)",
};

export interface AlertIconProps extends React.ComponentProps<"svg"> {
  /** Overrides the status glyph that would otherwise be inferred from the parent `<Alert variant>`. */
  icon?: LucideIcon;
}

/** Leading status glyph. Optional — omit `<AlertIcon />` from the composition for an icon-less alert. */
function AlertIcon({ icon, className, ...props }: AlertIconProps) {
  const { variant, tone } = React.useContext(AlertContext);
  const Icon = icon ?? statusIcon[variant];
  return (
    <Icon
      aria-hidden="true"
      data-slot="alert-icon"
      className={cn("mt-0.5 size-5 shrink-0", tone === "soft" ? softFg[variant] : "text-current", className)}
      {...props}
    />
  );
}

function AlertBody({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-body" className={cn("flex min-w-0 flex-1 flex-col gap-1", className)} {...props} />;
}

function AlertTitle({ className, ...props }: React.ComponentProps<"p">) {
  const { variant, tone } = React.useContext(AlertContext);
  return (
    <p
      data-slot="alert-title"
      className={cn("font-sans text-sm leading-5 font-bold", tone === "solid" ? "text-current" : softFg[variant], className)}
      {...props}
    />
  );
}

function AlertDescription({ className, ...props }: React.ComponentProps<"p">) {
  const { tone } = React.useContext(AlertContext);
  return (
    <p
      data-slot="alert-description"
      className={cn(
        "font-sans text-sm leading-5",
        tone === "solid" ? "text-current/90" : "text-(--alert-description-fg)",
        className,
      )}
      {...props}
    />
  );
}

/** Wraps action buttons/links (e.g. "Retry", "View details") below the description. */
function AlertActions({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-actions" className={cn("mt-1 flex flex-wrap items-center gap-2", className)} {...props} />;
}

function AlertAction({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="alert-action"
      className={cn(
        "inline-flex h-7 shrink-0 items-center justify-center rounded-md border border-current/30 bg-transparent px-3 font-sans text-xs font-bold tracking-[0.6px] uppercase outline-none transition-colors hover:bg-current/10 focus-visible:ring-[3px] focus-visible:ring-ring/50",
        className,
      )}
      {...props}
    />
  );
}

function AlertClose({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="alert-close"
      className={cn(
        "shrink-0 rounded-xs opacity-70 outline-none transition-opacity hover:opacity-100 focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none [&_svg]:size-4",
        className,
      )}
      {...props}
    >
      <X aria-hidden="true" />
      <span className="sr-only">Close</span>
    </button>
  );
}

export {
  Alert,
  AlertIcon,
  AlertBody,
  AlertTitle,
  AlertDescription,
  AlertActions,
  AlertAction,
  AlertClose,
  alertVariants,
};
export type { AlertVariant, AlertTone };
