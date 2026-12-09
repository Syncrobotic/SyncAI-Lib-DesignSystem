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
type AlertTone = "solid" | "soft" | "hint";

const AlertContext = React.createContext<{ variant: AlertVariant; tone: AlertTone }>({
  variant: "info",
  tone: "soft",
});

const alertVariants = cva(
  // 998:12159 — 8 of radius, 17/13 of padding, one hairline for every hue,
  // and the close pushed to the far edge.
  "relative flex w-full items-start justify-between gap-2 rounded-sm border border-(--alert-border) px-4 py-3 font-sans backdrop-blur-[3px]",
  {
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
        // 872:13215 — the text-only card: white glass, no tint, a lift
        // instead of a hue.
        hint: "border-(--alert-hint-border) bg-(--alert-hint-bg) shadow-[var(--alert-hint-shadow)] backdrop-blur-[6px]",
      },
    },
    compoundVariants: [
      { variant: "info", tone: "soft", className: "bg-(--alert-info-bg)" },
      { variant: "success", tone: "soft", className: "bg-(--alert-success-bg)" },
      { variant: "warning", tone: "soft", className: "bg-(--alert-warning-bg)" },
      { variant: "error", tone: "soft", className: "bg-(--alert-error-bg)" },
      { variant: "neutral", tone: "soft", className: "bg-(--alert-neutral-bg)" },

      // Solid tone — filled background (mirrors Badge's solid tone). The ink is
      // a token, never `text-white`: the semantic fills are dark in light mode
      // and bright in dark mode, so the ink flips with them. The fills read
      // --semantic-* rather than Tailwind's --color-* alias — the alias is
      // declared once on :root, so it resolves there and inherits the page's
      // theme into a forced-light panel.
      { variant: "info", tone: "solid", className: "bg-(--semantic-info-fill) text-(--on-info)" },
      { variant: "success", tone: "solid", className: "bg-(--semantic-success-fill) text-(--on-success)" },
      { variant: "warning", tone: "solid", className: "bg-(--semantic-warning-fill) text-(--on-warning)" },
      // error 原本走 --destructive —— 那個 token 的深色值是 #c97a7a，於是深色下同一個
      // 「實心錯誤」在 Alert、Badge、Chip 上是三個不同的紅。改成跟 Badge 同一個填色。
      { variant: "error", tone: "solid", className: "bg-(--semantic-error-fill) text-(--on-error)" },
      { variant: "neutral", tone: "solid", className: "bg-(--neutral-700) text-white" },
    ],
    defaultVariants: { variant: "info", tone: "soft" },
  },
);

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

// The vivid hue per variant. Only the glyph wears it now — the heading is
// ink, the way 998:12165 draws it.
const softFg: Record<AlertVariant, string> = {
  info: "text-(--alert-info-icon-fg)",
  success: "text-(--alert-success-icon-fg)",
  warning: "text-(--alert-warning-icon-fg)",
  error: "text-(--alert-error-icon-fg)",
  neutral: "text-(--alert-neutral-icon-fg)",
};

export interface AlertIconProps extends React.ComponentProps<"svg"> {
  /** Overrides the status glyph that would otherwise be inferred from the parent `<Alert variant>`. */
  icon?: LucideIcon;
}

/**
 * Leading status glyph. 998:12161 gives it a 40 box on a 12 radius holding a
 * 30 glyph; the hint card (872:13220) has no box and a 20 glyph, since there
 * is no status to carry.
 */
function AlertIcon({ icon, className, ...props }: AlertIconProps) {
  const { variant, tone } = React.useContext(AlertContext);
  const Icon = icon ?? statusIcon[variant];

  if (tone === "hint") {
    return (
      <Icon
        aria-hidden="true"
        data-slot="alert-icon"
        className={cn("size-5 shrink-0 text-(--alert-hint-icon-fg)", className)}
        {...props}
      />
    );
  }

  return (
    <span
      data-slot="alert-icon-tile"
      className={cn("flex size-10 shrink-0 items-center justify-center rounded-md", tone === "soft" ? softFg[variant] : "text-current")}
    >
      <Icon aria-hidden="true" data-slot="alert-icon" className={cn("size-[30px]", className)} {...props} />
    </span>
  );
}

function AlertBody({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-body" className={cn("flex min-w-0 flex-1 flex-col", className)} {...props} />;
}

/** The glyph and the words travel together; the close sits apart from them. */
function AlertMain({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-main" className={cn("flex min-w-0 flex-1 items-center gap-2", className)} {...props} />;
}

function AlertTitle({ className, ...props }: React.ComponentProps<"p">) {
  const { tone } = React.useContext(AlertContext);
  return (
    <p
      data-slot="alert-title"
      className={cn(
        // The hue is on the glyph; the heading is ink (998:12165), or the
        // card's own 18/medium when there is no status to show.
        // 998:12164 gives the heading a 16 line box, not the font's own
        // normal — which on a stack that can set CJK is nearer 22 and made
        // every alert 7 too tall.
        tone === "hint" ? "font-sans text-[18px]/[1.2] font-medium" : "font-sans text-[14px]/[1.2] font-bold",
        tone === "solid" ? "text-current" : "text-(--alert-title-fg)",
        className,
      )}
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
        tone === "hint" ? "font-sans text-[16px]/[1.5]" : "font-sans text-[12px]/[1.5]",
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
        "inline-flex h-7 shrink-0 items-center justify-center rounded-md border border-current/30 bg-transparent px-3 font-sans text-xs font-bold tracking-[0.6px] outline-none transition-colors hover:bg-current/10 focus-visible:ring-[3px] focus-visible:ring-ring/50",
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
        "shrink-0 cursor-pointer rounded-xs text-(--alert-close-fg) opacity-70 outline-none transition-opacity not-disabled:hover:opacity-100 focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed [&_svg]:size-4",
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
  AlertMain,
  AlertBody,
  AlertTitle,
  AlertDescription,
  AlertActions,
  AlertAction,
  AlertClose,
  alertVariants,
};
export type { AlertVariant, AlertTone };
