"use client";

import * as React from "react";
import { AlertDialog as AlertDialogPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";
import { Button } from "@/registry/syncai/ui/button";
import { DialogFooter, DialogHeader, DialogSurface } from "@/registry/syncai/ui/dialog";

// SyncAI Component Library › Alert Dialog — component set 2718:627.
//
// Only for what can't be undone: deleting a route, stopping every robot,
// revoking access. It is Dialog's small surface (360, radius 16) with no close
// button — Esc or the cancel button are the way out, and focus starts on
// cancel. The confirm button names the consequence ("Stop 14 Robots") and is
// Destructive; the cancel names what is kept ("Keep Route") and is Ghost.
// Anything that can be undone should just happen, with Undo in a Toast.

const AlertDialog = AlertDialogPrimitive.Root;
const AlertDialogTrigger = AlertDialogPrimitive.Trigger;

export interface AlertDialogContentProps extends React.ComponentProps<typeof AlertDialogPrimitive.Content> {
  /** 加在遮罩上的 class；Dialog 也有同名 prop，用來把面板的主題帶到 body 上的遮罩。 */
  overlayClassName?: string;
}

function AlertDialogContent({ className, children, overlayClassName, ...props }: AlertDialogContentProps) {
  return (
    <AlertDialogPrimitive.Portal>
      <AlertDialogPrimitive.Overlay
        data-slot="alert-dialog-overlay"
        className={cn(
          "fixed inset-0 z-50 bg-(--scrim) backdrop-blur-[6px] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0",
          overlayClassName,
        )}
      />
      <AlertDialogPrimitive.Content
        data-slot="alert-dialog-content"
        className={cn(
          "fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-[360px] -translate-x-1/2 -translate-y-1/2 duration-200 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
          className,
        )}
        {...props}
      >
        <DialogSurface size="sm" className="max-w-none">
          {children}
        </DialogSurface>
      </AlertDialogPrimitive.Content>
    </AlertDialogPrimitive.Portal>
  );
}

function AlertDialogHeader({ className, ...props }: React.ComponentProps<typeof DialogHeader>) {
  return <DialogHeader className={cn("pr-0", className)} {...props} />;
}

function AlertDialogTitle({ className, ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Title>) {
  return (
    <AlertDialogPrimitive.Title
      data-slot="alert-dialog-title"
      className={cn("font-sans text-[18px]/[1.2] font-medium text-(--dlg-title)", className)}
      {...props}
    />
  );
}

function AlertDialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Description>) {
  return (
    <AlertDialogPrimitive.Description
      data-slot="alert-dialog-description"
      className={cn("font-sans text-[16px] leading-[var(--dlg-body-leading,24px)] text-(--dlg-body)", className)}
      {...props}
    />
  );
}

const AlertDialogFooter = DialogFooter;

/** 取消鈕：Ghost，文字寫出保留什麼（例如 Keep Route）。對話框打開時焦點先落在這裡。 */
function AlertDialogCancel({ ...props }: React.ComponentProps<typeof Button>) {
  return (
    <AlertDialogPrimitive.Cancel asChild>
      <Button variant="ghost" {...props} />
    </AlertDialogPrimitive.Cancel>
  );
}

/** 確認鈕：Destructive，文字寫出後果（例如 Stop 14 Robots）。 */
function AlertDialogAction({ ...props }: React.ComponentProps<typeof Button>) {
  return (
    <AlertDialogPrimitive.Action asChild>
      <Button variant="destructive" {...props} />
    </AlertDialogPrimitive.Action>
  );
}

export {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
};
