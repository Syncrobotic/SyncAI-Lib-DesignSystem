"use client";

import * as React from "react";
import { Lock } from "lucide-react";

import { cn } from "@/lib/utils";
import { EmptyState } from "./empty-state";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

// Permission Gate — Figma 2926:484 (page "Permission Gate" 2926:220), drawn back from this code.
//
// Decides by permission strings, never by a role's name, and shows what it
// guards one of four ways: hidden for what this viewer can never have here,
// disabled with a reason for what someone like them could be given, read-only
// for settings they may read, forbidden for a region they may not. A disabled
// action stays a Tab stop (aria-disabled), so the reason is reached by
// keyboard and screen reader; Enter, Space or a tap shows it instead of
// running the action. The gate is client-side only: the server checks every
// request again.

export type PermissionMatch = "all" | "any";

/** A `can` from a flat list of the viewer's permission strings. */
export function permissionsFrom(permissions: readonly string[]): (permission: string) => boolean {
  const held = new Set(permissions);
  return (permission) => held.has(permission);
}

export interface PermissionCheck {
  /** The decision, when you already have it. Wins over `can`. */
  allowed?: boolean;
  can?: (permission: string) => boolean;
  permission?: string | readonly string[];
  match?: PermissionMatch;
}

/** Whether the check passes. With neither `allowed` nor `can`, nothing is allowed. */
export function isAllowed({ allowed, can, permission, match = "all" }: PermissionCheck): boolean {
  if (allowed !== undefined) return allowed;
  if (!can || permission === undefined) return false;
  const list: readonly string[] = typeof permission === "string" ? [permission] : permission;
  return match === "any" ? list.some(can) : list.every(can);
}

export interface PermissionGateLabels {
  /** The heading of `forbidden`. */
  forbidden: React.ReactNode;
  /** Before the reason on `read-only`. */
  readOnly: React.ReactNode;
}

export const defaultPermissionGateLabels: PermissionGateLabels = {
  forbidden: "You don't have access to this",
  readOnly: "Read only.",
};

export interface PermissionGateProps extends PermissionCheck {
  /** How the guarded part shows when it is not allowed. */
  mode?: "hidden" | "disabled" | "read-only" | "forbidden";
  /** Why it is not allowed and who can change it: the tooltip of `disabled`, the line of `read-only`, the body of `forbidden`. */
  reason?: React.ReactNode;
  /** Shown instead when `hidden`. */
  fallback?: React.ReactNode;
  labels?: Partial<PermissionGateLabels>;
  /** For `disabled`, one control. A function gets `readOnly` and renders the values itself. */
  children: React.ReactNode | ((state: { readOnly: boolean }) => React.ReactNode);
  /** Portal mount node for the reason's tooltip. */
  container?: HTMLElement | null;
  className?: string;
}

function DisabledAction({
  reason,
  container,
  children,
}: {
  reason: React.ReactNode;
  container?: HTMLElement | null;
  children: React.ReactElement<Record<string, unknown>>;
}) {
  const id = React.useId();
  const [open, setOpen] = React.useState(false);
  // preventDefault also stops the trigger's own click handler from shutting the tooltip again.
  const show = (event: React.SyntheticEvent) => {
    event.preventDefault();
    setOpen(true);
  };
  const control = React.cloneElement(children, {
    "aria-disabled": true,
    "aria-describedby": reason ? id : undefined,
    disabled: undefined,
    // The action never runs; pressing it shows why.
    onClick: show,
    onKeyDown: (event: React.KeyboardEvent) => {
      if (event.key === "Enter" || event.key === " ") show(event);
    },
  });
  return (
    <Tooltip open={open} onOpenChange={setOpen}>
      <TooltipTrigger asChild>{control}</TooltipTrigger>
      {reason ? (
        <TooltipContent container={container} className="max-w-64">
          {reason}
        </TooltipContent>
      ) : null}
      {/* The reason is the control's description whether the tooltip is open or not. */}
      {reason ? (
        <span id={id} hidden>
          {reason}
        </span>
      ) : null}
    </Tooltip>
  );
}

function PermissionGate({
  mode = "hidden",
  reason,
  fallback = null,
  labels: labelsProp,
  children,
  container,
  className,
  ...check
}: PermissionGateProps) {
  const labels = { ...defaultPermissionGateLabels, ...labelsProp };
  const ok = isAllowed(check);
  const render = (readOnly: boolean) => (typeof children === "function" ? children({ readOnly }) : children);

  if (ok) return <>{render(false)}</>;

  if (mode === "hidden") return <>{fallback}</>;

  if (mode === "disabled") {
    if (!React.isValidElement(children)) return null;
    return (
      <DisabledAction reason={reason} container={container}>
        {children as React.ReactElement<Record<string, unknown>>}
      </DisabledAction>
    );
  }

  if (mode === "forbidden") {
    return (
      <EmptyState
        icon={<Lock />}
        title={labels.forbidden}
        description={reason}
        className={className}
      />
    );
  }

  // read-only
  return (
    <div role="group" data-slot="permission-gate" data-mode="read-only" className={cn("flex flex-col gap-3", className)}>
      <p className="flex items-start gap-2 font-sans text-[12px]/[18px] text-(--text-secondary)">
        <Lock aria-hidden="true" className="mt-px size-3.5 shrink-0" />
        <span>
          {labels.readOnly}
          {reason ? <> {reason}</> : null}
        </span>
      </p>
      {typeof children === "function" ? (
        render(true)
      ) : (
        // A plain child sits in a disabled fieldset, so nothing in it can be changed.
        <fieldset disabled className="contents">
          {children}
        </fieldset>
      )}
    </div>
  );
}

export { PermissionGate };
