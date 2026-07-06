"use client";

import { X } from "lucide-react";
import { Button } from "@/registry/syncai/ui/button";
import {
  Toast,
  ToastBody,
  ToastClose,
  ToastDescription,
  ToastIcon,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  toastVariants,
  useToastQueue,
  type ToastVariant,
} from "@/registry/syncai/ui/toast";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------------
 * Static surface mocks
 *
 * Unlike Dialog/Tooltip, Radix `Toast.Root` portals into whichever DOM node
 * registers itself as the `ToastViewport` (found via ref) rather than
 * `document.body` — so a real, mounted `<Toast>` *would* actually render
 * correctly-themed inside a `.light`/`.dark` `PreviewPanel`. Even so, these
 * sections reproduce the Figma spec's permanently-open (non-dismissing,
 * non-auto-expiring) surfaces, so they're built from the same
 * `toastVariants`/`ToastIcon`/`ToastTitle`/`ToastDescription` primitives the
 * real Toast uses (`ToastTitle`/`ToastDescription` are plain, context-free
 * elements upstream, and `ToastIcon` accepts an explicit `variant`), just
 * wrapped in a plain, non-portaled `<div>` instead of `Toast.Root` (which
 * requires a `ToastProvider` ancestor). A genuinely interactive,
 * auto-dismissing Toast is demonstrated separately in "03. Live Example"
 * below.
 * ---------------------------------------------------------------------- */

function MockCloseIcon() {
  return (
    <span aria-hidden="true" className="shrink-0 opacity-70 [&_svg]:size-3.5">
      <X />
    </span>
  );
}

function MockToastRow({
  variant,
  title,
  description,
}: {
  variant: Exclude<ToastVariant, "simple">;
  title: string;
  description: string;
}) {
  return (
    <div className={cn(toastVariants({ variant }))}>
      <ToastIcon variant={variant} />
      <ToastBody>
        <ToastTitle variant={variant}>{title}</ToastTitle>
        <ToastDescription variant={variant}>{description}</ToastDescription>
      </ToastBody>
      <MockCloseIcon />
    </div>
  );
}

function MockSimpleToast({ children }: { children: React.ReactNode }) {
  return (
    <div className={cn(toastVariants({ variant: "simple" }), "w-fit")}>
      <ToastDescription variant="simple">{children}</ToastDescription>
    </div>
  );
}

function PositionChip({ dark, children }: { dark?: boolean; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex h-10 items-center justify-center rounded-lg border px-5 font-ui text-sm font-bold tracking-[1.1px] uppercase backdrop-blur-sm",
        dark
          ? "border-white/20 bg-white/5 text-white/90 shadow-[0_0_15px_0_rgba(255,255,255,0.05)]"
          : "border-primary/20 bg-primary/5 text-primary",
      )}
    >
      {children}
    </span>
  );
}

/* --------------------------------- 01. Semantic Variants --------------------------------- */

const semanticVariants: { variant: Exclude<ToastVariant, "simple">; title: string; description: string }[] = [
  { variant: "success", title: "Success", description: "Profile updated successfully." },
  { variant: "info", title: "Information", description: "New sync cycle starting." },
  { variant: "warning", title: "Warning", description: "Storage nearing capacity." },
  { variant: "error", title: "Error", description: "Connection failed. Retry?" },
];

function SemanticVariantsDemo() {
  return (
    <div className="flex w-full flex-col gap-2">
      {semanticVariants.map((s) => (
        <MockToastRow key={s.variant} variant={s.variant} title={s.title} description={s.description} />
      ))}
    </div>
  );
}

/* -------------------------------------- 02. Simple -------------------------------------- */

function SimpleDemo({ dark }: { dark?: boolean }) {
  return (
    <div className="flex w-full flex-col items-start gap-2">
      <div className="flex flex-wrap items-start gap-2">
        <PositionChip dark={dark}>Top Left</PositionChip>
        <PositionChip dark={dark}>Top Center</PositionChip>
        <PositionChip dark={dark}>Top Right</PositionChip>
      </div>
      <div className="flex flex-wrap items-start gap-2">
        <PositionChip dark={dark}>Bottom Left</PositionChip>
        <PositionChip dark={dark}>Bottom Center</PositionChip>
      </div>
      <PositionChip dark={dark}>Bottom Right</PositionChip>
      <MockSimpleToast>Message sent to archives.</MockSimpleToast>
    </div>
  );
}

/* ----------------------------------- 03. Live Example ----------------------------------- */

function LiveToastDemo() {
  const { toasts, show, dismiss } = useToastQueue();

  return (
    <ToastProvider>
      <Button
        onClick={() =>
          show({
            variant: "success",
            title: "Success",
            description: "Profile updated successfully.",
            duration: 4000,
          })
        }
      >
        Trigger Toast
      </Button>
      {toasts.map((t) => (
        <Toast
          key={t.id}
          variant={t.variant}
          duration={t.duration}
          onOpenChange={(open) => {
            // Delay the state removal past the exit transition (~200ms)
            // so the animate-out/fade-out classes get to finish playing.
            if (!open) setTimeout(() => dismiss(t.id), 200);
          }}
        >
          <ToastIcon />
          <ToastBody>
            {t.title ? <ToastTitle>{t.title}</ToastTitle> : null}
            {t.description ? <ToastDescription>{t.description}</ToastDescription> : null}
          </ToastBody>
          <ToastClose />
        </Toast>
      ))}
      <ToastViewport />
    </ToastProvider>
  );
}

/* --------------------------------------- Page ---------------------------------------- */

export default function ToastPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-ui text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Toast</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Toast</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            Toast 用於向使用者提供操作後的即時非阻斷式反饋，不會像 Modal / Dialog
            一樣強制中斷使用者的工作流程，而是默默出現在畫面的邊緣，並在設定的時間（例如 3 到 5
            秒）後自動淡出。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Semantic Variants"
            code={`<Toast variant="success">\n  <ToastIcon />\n  <ToastBody>\n    <ToastTitle>Success</ToastTitle>\n    <ToastDescription>Profile updated successfully.</ToastDescription>\n  </ToastBody>\n  <ToastClose />\n</Toast>\n<Toast variant="info">...</Toast>\n<Toast variant="warning">...</Toast>\n<Toast variant="error">...</Toast>`}
          >
            <PreviewPanel className="items-center justify-center">
              <SemanticVariantsDemo />
            </PreviewPanel>
            <PreviewPanel dark className="items-center justify-center">
              <SemanticVariantsDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Simple"
            code={`<ToastViewport position="top-left" />\n<ToastViewport position="top-center" />\n<ToastViewport position="top-right" />\n<ToastViewport position="bottom-left" />\n<ToastViewport position="bottom-center" />\n<ToastViewport position="bottom-right" />\n\n<Toast variant="simple">\n  <ToastDescription>Message sent to archives.</ToastDescription>\n</Toast>`}
          >
            <PreviewPanel className="min-h-70 items-center justify-center">
              <SimpleDemo />
            </PreviewPanel>
            <PreviewPanel dark className="min-h-70 items-center justify-center">
              <SimpleDemo dark />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. Live Example"
            code={`const { toasts, show, dismiss } = useToastQueue();\n\n<Button onClick={() => show({ variant: "success", title: "Success", description: "Profile updated successfully." })}>\n  Trigger Toast\n</Button>\n\n<ToastProvider>\n  {toasts.map((t) => (\n    <Toast key={t.id} variant={t.variant} onOpenChange={(open) => !open && dismiss(t.id)}>\n      <ToastIcon />\n      <ToastBody>\n        <ToastTitle>{t.title}</ToastTitle>\n        <ToastDescription>{t.description}</ToastDescription>\n      </ToastBody>\n      <ToastClose />\n    </Toast>\n  ))}\n  <ToastViewport />\n</ToastProvider>`}
          >
            <PreviewPanel className="items-center justify-center">
              <LiveToastDemo />
            </PreviewPanel>
            <PreviewPanel dark className="items-center justify-center">
              <LiveToastDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
