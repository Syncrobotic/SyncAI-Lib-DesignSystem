"use client";

import * as React from "react";
import { Lightbulb } from "lucide-react";
import { Button } from "@/registry/syncai/ui/button";
import {
  Alert,
  AlertBody,
  AlertClose,
  AlertDescription,
  AlertIcon,
  AlertMain,
  AlertTitle,
  type AlertVariant,
} from "@/registry/syncai/ui/alert";
import { BrandScope } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Website 814:14732 — 01 Semantic Variants (998:12156) and 02 Text Group
 * (872:13202).
 *
 * One button per variant, and the alert it raises appears where an inline
 * alert belongs: in the frame, directly above the button that raised it,
 * pushing the frame taller. That is the whole difference between this and a
 * toast, which floats at the edge of the window and costs the layout nothing.
 *
 * It stays until it is dismissed. Going away on a timer is what a Toast does:
 * this one is part of the layout, and taking itself out of the flow while the
 * reader is looking elsewhere would move the page under them.
 * ------------------------------------------------------------------------- */

/** A raised alert opens downward into the room it makes for itself, and
 *  withdraws the same way rather than blinking out of the layout. */
const ENTER = "animate-in fade-in-0 slide-in-from-top-2 duration-300 ease-out";
const LEAVE = "animate-out fade-out-0 slide-out-to-top-2 duration-200 ease-in";

/** How long the withdrawal itself takes. There is no dwell: an inline alert
 *  is part of the layout and stays until it is dismissed — going away on a
 *  timer is what a Toast does. */
const EXIT = 200;

/**
 * Keeps the raised ids, marks one as leaving when it is dismissed and takes it
 * out of the layout once the exit has played. `toggle` is what the demo's
 * buttons call, so the card the file draws without a dismiss can still be put
 * away again.
 */
function useRaised<T extends string>() {
  const [open, setOpen] = React.useState<T[]>([]);
  const [leaving, setLeaving] = React.useState<T[]>([]);
  const timers = React.useRef(new Map<T, ReturnType<typeof setTimeout>>());

  React.useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach((timer) => clearTimeout(timer));
      pending.clear();
    };
  }, []);

  const dismiss = React.useCallback((id: T) => {
    const running = timers.current.get(id);
    if (running) return;
    setLeaving((ids) => (ids.includes(id) ? ids : [...ids, id]));
    timers.current.set(
      id,
      setTimeout(() => {
        setOpen((ids) => ids.filter((each) => each !== id));
        setLeaving((ids) => ids.filter((each) => each !== id));
        timers.current.delete(id);
      }, EXIT),
    );
  }, []);

  const raise = React.useCallback((id: T) => {
    const running = timers.current.get(id);
    if (running) clearTimeout(running);
    timers.current.delete(id);
    setLeaving((ids) => ids.filter((each) => each !== id));
    setOpen((ids) => (ids.includes(id) ? ids : [...ids, id]));
  }, []);

  const toggle = React.useCallback(
    (id: T) => {
      if (open.includes(id) && !leaving.includes(id)) dismiss(id);
      else raise(id);
    },
    [open, leaving, dismiss, raise],
  );

  return { open, leaving, raise, dismiss, toggle };
}

/* --------------------------- 01. Semantic Variants --------------------------- */

const SEMANTIC: { id: AlertVariant; label: string; title: string; message: string }[] = [
  { id: "success", label: "Success", title: "Success", message: "Profile updated successfully." },
  { id: "info", label: "Info", title: "Information", message: "New sync cycle starting." },
  { id: "warning", label: "Warning", title: "Warning", message: "Storage nearing capacity." },
  { id: "error", label: "Error", title: "Error", message: "Connection failed. Retry?" },
];

function SemanticDemo() {
  const { open, leaving, toggle, dismiss } = useRaised<AlertVariant>();

  return (
    <div className="flex w-full flex-col items-center gap-4">
      {open.length > 0 ? (
        <div className="flex w-full max-w-[300px] flex-col gap-2">
          {SEMANTIC.filter((item) => open.includes(item.id)).map((item) => (
            <Alert
              key={item.id}
              variant={item.id}
              className={cn(leaving.includes(item.id) ? LEAVE : ENTER, "w-full")}
            >
              <AlertMain>
                <AlertIcon />
                <AlertBody>
                  <AlertTitle>{item.title}</AlertTitle>
                  <AlertDescription>{item.message}</AlertDescription>
                </AlertBody>
              </AlertMain>
              <AlertClose onClick={() => dismiss(item.id)} />
            </Alert>
          ))}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-center gap-2">
        {SEMANTIC.map((item) => (
          <Button key={item.id} variant="secondary" onClick={() => toggle(item.id)}>
            {item.label}
          </Button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------ 02. Text Group ------------------------------- */

const TEXT_GROUP = [
  { id: "plain", label: "Text only", dismissible: false },
  { id: "dismissible", label: "With close", dismissible: true },
];

function TextGroupDemo() {
  const { open, leaving, toggle, dismiss } = useRaised<string>();

  return (
    <div className="flex w-full flex-col items-center gap-4">
      {open.length > 0 ? (
        <div className="flex w-full max-w-[384px] flex-col gap-2">
          {TEXT_GROUP.filter((card) => open.includes(card.id)).map((card) => (
            <Alert
              key={card.id}
              variant="neutral"
              tone="hint"
              role="status"
              className={cn(leaving.includes(card.id) ? LEAVE : ENTER, "w-full")}
            >
              <AlertMain className="items-start">
                <AlertIcon icon={Lightbulb} />
                <AlertBody>
                  <AlertTitle>Cloud Render</AlertTitle>
                  <AlertDescription>
                    Optimization complete. Ready for export. Optimization complete.
                  </AlertDescription>
                </AlertBody>
              </AlertMain>
              {card.dismissible ? (
                <AlertClose onClick={() => dismiss(card.id)} />
              ) : (
                // The file draws one card without a dismiss; it needs the same
                // right-hand gutter so both read as one family.
                <span className="size-4 shrink-0" aria-hidden="true" />
              )}
            </Alert>
          ))}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-center gap-2">
        {TEXT_GROUP.map((card) => (
          <Button key={card.id} variant="secondary" onClick={() => toggle(card.id)}>
            {card.label}
          </Button>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------- Page ------------------------------------- */

const semanticCode = `{/* 四個語意色共用同一塊版型：40 的圖示框、14/16 bold 標題、12/24 訊息 */}
<Alert variant="success">
  <AlertMain>
    <AlertIcon />
    <AlertBody>
      <AlertTitle>Success</AlertTitle>
      <AlertDescription>Profile updated successfully.</AlertDescription>
    </AlertBody>
  </AlertMain>
  <AlertClose onClick={dismiss} />
</Alert>`;

const textGroupCode = `{/* 872:13215 — 不上色的版本：白玻璃、18/medium 標題、16/24 內文 */}
<Alert variant="neutral" tone="hint" role="status">
  <AlertMain className="items-start">
    <AlertIcon icon={Lightbulb} />
    <AlertBody>
      <AlertTitle>Cloud Render</AlertTitle>
      <AlertDescription>Optimization complete. Ready for export.</AlertDescription>
    </AlertBody>
  </AlertMain>
  {/* 關閉鈕是選配的：稿上兩張卡，一張有、一張沒有 */}
  <AlertClose onClick={dismiss} />
</Alert>`;

export default function InlineAlertPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Inline Alert</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Inline Alert
            是直接嵌入在網頁內容流之中的非阻斷式局部提示元件，當系統需要針對使用者的特定操作提供與當前上下文直接相關的資訊引導、警告或失敗回饋時，本元件會精準地出現在該特定區域，透過推移版面來引起注意。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher + the previews it re-themes */}
      <BrandScope>
        <div className="flex flex-col gap-32">
          <Reveal>
            <ShowcaseSection
              title="01. Semantic Variants"
              code={semanticCode}
              codeFooter="一個語意色一顆按鈕；按下去提示就長在按鈕上方、把版面撐開，可以疊加。它不會自己消失 —— 按叉或再按一次按鈕才收起來。"
            >
              <PreviewPanel className="min-h-[180px] items-center justify-center">
                <SemanticDemo />
              </PreviewPanel>
              <PreviewPanel dark className="min-h-[180px] items-center justify-center">
                <SemanticDemo />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>

          <Reveal>
            <ShowcaseSection
              title="02. Text Group"
              code={textGroupCode}
              codeFooter="沒有語意色的版本：只有一盞提示燈、標題與內文，關閉鈕可有可無。"
            >
              <PreviewPanel className="min-h-[180px] items-center justify-center">
                <TextGroupDemo />
              </PreviewPanel>
              <PreviewPanel dark className="min-h-[180px] items-center justify-center">
                <TextGroupDemo />
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        </div>
      </BrandScope>

      <Reveal>
        <PropsTable of={["Alert", "AlertIcon"]} />
      </Reveal>
    </div>
  );
}
