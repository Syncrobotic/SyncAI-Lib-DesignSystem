import * as React from "react";

import { cn } from "@/lib/utils";
import { inputVariants } from "@/registry/syncai/ui/input";

// SyncAI Component Library › Input Group (2720:265).
//
// An icon, a unit or a button on the edge of a field. The group draws the
// field — Input's own surface and --in-* colours — and the <input> inside is
// bare, so the border, focus and error belong to the whole row and an addon of
// any width just takes its place in the flex line instead of being padded for.
// The group reads its states off the input with has-[]: a div is never
// :focus-visible or :disabled, and every non-editable element is :read-only,
// which is why Input's own hover (guarded by not-read-only) never fires here.
// Focus and error draw their second pixel as an inset shadow, so nothing moves.

// Written out in full: Tailwind only generates classes it can read in the source.
const groupClass = [
  "gap-2 pl-3 pr-3 has-[>button:last-child]:pr-0.5",
  "not-has-[input:disabled]:not-has-[input[aria-invalid=true]]:not-has-[input:focus-visible]:hover:border-(--in-hover-border)",
  "has-[input:focus-visible]:border-(--in-focus-border) has-[input:focus-visible]:outline-solid has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-0 has-[input:focus-visible]:outline-(--focus-outline)",
  "has-[input:focus-visible]:shadow-[var(--in-focus-shadow),var(--in-inset),inset_0_0_0_1px_var(--in-focus-border)]",
  "has-[input[aria-invalid=true]]:border-(--in-error) has-[input[aria-invalid=true]]:shadow-[var(--in-error-shadow),var(--in-inset),inset_0_0_0_1px_var(--in-error)]",
  "has-[input[aria-invalid=true]]:has-[input:focus-visible]:outline-(--in-error)/20",
  "has-[input:disabled]:cursor-not-allowed has-[input:disabled]:border-(--in-disabled-border) has-[input:disabled]:bg-[image:none] has-[input:disabled]:bg-(--in-disabled-overlay) has-[input:disabled]:text-(--in-disabled-fg) has-[input:disabled]:shadow-none",
].join(" ");

function InputGroup({
  className,
  inputSize = "default",
  ...props
}: React.ComponentProps<"div"> & {
  /** 高度，跟 Input 的 inputSize 一樣：sm 32、default 40、lg 48。 */
  inputSize?: "default" | "sm" | "lg";
}) {
  return <div data-slot="input-group" className={cn(inputVariants({ inputSize }), groupClass, className)} {...props} />;
}

function InputGroupInput({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      data-slot="input-group-input"
      className={cn(
        "h-full min-w-0 flex-1 bg-transparent text-inherit outline-none placeholder:text-(--in-placeholder) disabled:cursor-not-allowed",
        "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-search-cancel-button]:appearance-none",
        className,
      )}
      {...props}
    />
  );
}

/** An icon or a unit at the edge of the field — not interactive. A unit sits after the value: 120 m. */
function InputGroupAddon({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="input-group-addon"
      className={cn("flex shrink-0 items-center text-(--text-secondary) select-none [&_svg]:size-5 [&_svg]:shrink-0", className)}
      {...props}
    />
  );
}

/** A button inside the field: 36 square on radius 4 for an icon, or an icon and a bold label. Icon-only ones need an aria-label. */
function InputGroupButton({ className, type = "button", ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type={type}
      data-slot="input-group-button"
      className={cn(
        "flex h-9 min-w-9 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-xs px-2 text-(--text-secondary) outline-none",
        "has-[>span]:text-[12px]/[18px] has-[>span]:font-bold has-[>span]:text-(--ig-action-fg)",
        "[&_svg]:size-5 has-[>span]:[&_svg]:size-4",
        "hover:bg-(--fill-muted) focus-visible:outline-2 focus-visible:outline-(--focus-outline)",
        "disabled:pointer-events-none disabled:text-(--text-disabled)",
        className,
      )}
      {...props}
    />
  );
}

export { InputGroup, InputGroupInput, InputGroupAddon, InputGroupButton };
