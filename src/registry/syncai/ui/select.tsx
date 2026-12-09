import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Select as SelectPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

// SyncAI Component Library › Select
// Figma — website page 75:2582 against library 20:4329.
//
// The trigger is close to the Input field but not the same surface: on light it
// is a white gradient behind a tint-soft border rather than solid white behind a
// brand one, and its blur is 5 rather than 8. Dark is the field's gradient with
// the brand colour at 25% instead of a fixed violet. Both live in --sel-*.

const selectTriggerVariants = cva(
  [
    "group/trigger flex w-full items-center justify-between gap-2 rounded-sm border outline-none",
    "px-[var(--sel-px)] font-sans transition-[color,box-shadow,border-color] duration-200 ease-out",
    "border-[color:var(--sel-border)] bg-[image:var(--sel-bg-image)] backdrop-blur-[var(--sel-blur)]",
    "text-[color:var(--sel-fg)] [text-shadow:var(--sel-value-shadow)] shadow-[var(--sel-shadow),var(--sel-inset)]",
    "data-[state=open]:shadow-[var(--sel-open-shadow),var(--sel-open-inset)]",
    // Hover, on a closed trigger that is neither disabled nor in error.
    "not-disabled:not-aria-invalid:hover:border-[color:var(--sel-hover-border)]",
    "not-disabled:not-aria-invalid:hover:text-[color:var(--sel-hover-fg)]",
    "not-disabled:not-aria-invalid:hover:backdrop-blur-[var(--sel-hover-blur)]",
    "not-disabled:not-aria-invalid:hover:data-[state=closed]:shadow-[var(--sel-hover-shadow),var(--sel-hover-inset)]",
    "data-[placeholder]:text-[color:var(--sel-placeholder)]",
    // The file marks focus on the border and the drop rather than with a ring.
    // --sel-focus-ring adds one back on dark, where that pair is not visible
    // enough on its own; see the token. It rides on outline rather than joining
    // the shadow list so the error state, which sets its own shadow, keeps it.
    "focus-visible:border-[color:var(--sel-focus-border)]",
    "focus-visible:shadow-[var(--sel-focus-shadow),var(--sel-focus-inset)]",
    "focus-visible:[outline:var(--sel-focus-ring)] focus-visible:outline-offset-2",
    // Disabled swaps the surface for a flat wash and keeps the text legible.
    "disabled:cursor-not-allowed disabled:border-[color:var(--sel-disabled-border)]",
    "disabled:bg-[image:none] disabled:bg-[color:var(--sel-disabled-bg)]",
    "disabled:text-[color:var(--sel-disabled-fg)] disabled:shadow-none",
    // Error keeps the surface and swaps the border, text and inset.
    "aria-invalid:border-[color:var(--sel-error)] aria-invalid:text-[color:var(--sel-error)]",
    "aria-invalid:shadow-[var(--sel-shadow),var(--sel-error-inset)]",
    "aria-invalid:data-[placeholder]:text-[color:var(--sel-error)]",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  ].join(" "),
  {
    variants: {
      selectSize: {
        default: "h-10 text-[16px]",
        sm: "h-8 rounded-sm text-[14px]",
        lg: "h-12 text-[16px]",
      },
    },
    defaultVariants: { selectSize: "default" },
  },
);

function Select({ ...props }: React.ComponentProps<typeof SelectPrimitive.Root>) {
  return <SelectPrimitive.Root data-slot="select" {...props} />;
}

function SelectGroup({ ...props }: React.ComponentProps<typeof SelectPrimitive.Group>) {
  return <SelectPrimitive.Group data-slot="select-group" {...props} />;
}

function SelectValue({ ...props }: React.ComponentProps<typeof SelectPrimitive.Value>) {
  return <SelectPrimitive.Value data-slot="select-value" {...props} />;
}

export interface SelectTriggerProps
  extends React.ComponentProps<typeof SelectPrimitive.Trigger>,
    VariantProps<typeof selectTriggerVariants> {}

/**
 * 這顆一定要有名字，而且給不了自己。Radix 把它渲染成 `role="combobox"`，而
 * combobox 不是「從內容取名」的角色 —— 裡面顯示的選項文字（或 placeholder）
 * 對輔助技術而言不算名稱。包在 `Field` 裡時由它的 `<label htmlFor>` 提供；
 * 單獨使用時要自己給 `aria-label`，否則讀螢幕的人只會聽到「下拉方塊」。
 */
function SelectTrigger({ className, selectSize = "default", children, ...props }: SelectTriggerProps) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={selectSize}
      className={cn(
        selectTriggerVariants({ selectSize }),
        // The joining edge, driven by data-panel-side, which the panel writes
        // onto this node — see SelectContent. Zero width rather than a
        // transparent border: a transparent one still mitres into the side
        // borders and leaves a nick in the outline at the seam. The trigger has
        // a fixed height and border-box sizing, so dropping one moves nothing.
        "data-[panel-side=bottom]:data-[state=open]:rounded-b-none",
        "data-[panel-side=bottom]:data-[state=open]:border-b-0",
        "data-[panel-side=top]:data-[state=open]:rounded-t-none",
        "data-[panel-side=top]:data-[state=open]:border-t-0",
        className,
      )}
      {...props}
    >
      <span className="flex min-w-0 flex-1 items-center gap-3 truncate">{children}</span>
      <SelectPrimitive.Icon asChild>
        <ChevronDown
          className="opacity-60 transition-transform duration-200 group-data-[state=open]/trigger:rotate-180"
          aria-hidden="true"
        />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

function SelectContent({
  className,
  children,
  position = "popper",
  container,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content> & {
  /** Portal mount node (defaults to `document.body`). Pass a node inside the
   *  surrounding scope when the panel must inherit it — a body-level portal
   *  escapes `.dark` and renders the light palette. */
  container?: HTMLElement | null;
}) {
  // Mirror the panel's side onto the trigger. The trigger cannot read it in
  // CSS — data-side lives on the panel and the panel is portalled away — and
  // routing it through React state put the trigger a frame behind the panel,
  // which showed as the joining edge blinking out. Writing the attribute
  // straight onto the node lands in the same paint instead.
  React.useEffect(() => {
    let observer: MutationObserver | undefined;
    let frame = 0;
    let trigger: HTMLElement | null = null;
    // Radix mounts and measures the panel over the frames after this runs, so
    // keep looking until it is there.
    const attach = () => {
      const panel = document.querySelector<HTMLElement>('[data-slot="select-content"]');
      trigger = document.querySelector<HTMLElement>('[data-slot="select-trigger"][data-state="open"]');
      if (!panel || !trigger) {
        frame = requestAnimationFrame(attach);
        return;
      }
      const node = trigger;
      const read = () => node.setAttribute("data-panel-side", panel.getAttribute("data-side") ?? "bottom");
      read();
      observer = new MutationObserver(read);
      observer.observe(panel, { attributes: true, attributeFilter: ["data-side"] });
    };
    attach();
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      trigger?.removeAttribute("data-panel-side");
    };
  }, []);

  return (
    <SelectPrimitive.Portal container={container}>
      <SelectPrimitive.Content
        data-slot="select-content"
        className={cn(
          // 跟 Combobox 同一個上限：清單區最高 16rem（面板含 p-2 就是 17rem），
          // 超過就捲，不再一路長到可視高度為止。兩者的長清單行為因此一致。
          "relative z-50 max-h-[min(17rem,var(--radix-select-content-available-height))] overflow-hidden",
          "w-[var(--radix-select-trigger-width)]",
          // Bottom corners only: the trigger above squares its own while open,
          // so the two read as one card rather than a floating panel.
          // The panel and the trigger read as one card: whichever edge they
          // meet on carries no border and no radius, and the outline runs
          // unbroken around the pair. Both ends are spelled out because the
          // panel flips above the trigger when there is no room below.
          "border border-[color:var(--sel-border)] p-2",
          "data-[side=bottom]:rounded-t-none data-[side=bottom]:rounded-b-sm data-[side=bottom]:border-t-0",
          "data-[side=top]:rounded-b-none data-[side=top]:rounded-t-sm data-[side=top]:border-b-0",
          "bg-[color:var(--sel-panel-bg)] bg-[image:var(--sel-panel-bg-image)]",
          "backdrop-blur-[var(--sel-panel-blur)] shadow-[var(--sel-panel-shadow)]",
          "data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
          className,
        )}
        sideOffset={0}
        position={position}
        {...props}
      >
        <SelectScrollUpButton />
        <SelectPrimitive.Viewport
          className={cn(
            "w-full",
          )}
        >
          {children}
        </SelectPrimitive.Viewport>
        <SelectScrollDownButton />
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
}

function SelectLabel({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Label>) {
  return (
    <SelectPrimitive.Label
      data-slot="select-label"
      className={cn(
        "px-2 py-1.5 font-sans text-xs font-bold tracking-[0.05em] text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

function SelectItem({ className, children, ...props }: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "relative flex w-full cursor-pointer items-center gap-3 rounded-xs px-4 py-3 outline-none select-none",
        "font-sans text-[16px]/[1.2] text-[color:var(--sel-item-fg)]",
        // Hover and selection are separate tints in the file, and a row can be
        // both — hover wins, so selection is scoped to a row that is not
        // highlighted rather than relying on which utility Tailwind emits last.
        "data-[highlighted]:bg-[color:var(--sel-item-hover-bg)] data-[highlighted]:text-[color:var(--sel-item-hover-fg)]",
        "not-data-[highlighted]:data-[state=checked]:bg-[color:var(--sel-item-active-bg)]",
        "not-data-[highlighted]:data-[state=checked]:text-[color:var(--sel-item-active-fg)]",
        "unavailable:cursor-not-allowed unavailable:text-(--text-disabled) unavailable:hover:bg-transparent",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  );
}

function SelectSeparator({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("pointer-events-none -mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  );
}

function SelectScrollUpButton({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.ScrollUpButton>) {
  return (
    <SelectPrimitive.ScrollUpButton
      data-slot="select-scroll-up-button"
      className={cn("flex cursor-default items-center justify-center py-1", className)}
      {...props}
    >
      <ChevronUp className="size-4" aria-hidden="true" />
    </SelectPrimitive.ScrollUpButton>
  );
}

function SelectScrollDownButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownButton>) {
  return (
    <SelectPrimitive.ScrollDownButton
      data-slot="select-scroll-down-button"
      className={cn("flex cursor-default items-center justify-center py-1", className)}
      {...props}
    >
      <ChevronDown className="size-4" aria-hidden="true" />
    </SelectPrimitive.ScrollDownButton>
  );
}

export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
  SelectScrollUpButton,
  SelectScrollDownButton,
  selectTriggerVariants,
};
