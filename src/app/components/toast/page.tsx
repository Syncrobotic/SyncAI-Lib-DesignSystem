"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { Button } from "@/registry/syncai/ui/button";
import {
  Toast,
  ToastAction,
  ToastActions,
  ToastBody,
  ToastDismiss,
  ToastClose,
  ToastDescription,
  ToastIcon,
  ToastMain,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  type ToastPosition,
  type ToastVariant,
} from "@/registry/syncai/ui/toast";
import { BrandScope, useBrand } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* ---------------------------------------------------------------------------
 * Website 325:4387 — 01 Semantic Variants (998:12018) and 02 Simple
 * (325:4585).
 *
 * A toast lives at the edge of the window, not inside a preview frame, so the
 * page works the way the component does: each section is buttons, and what
 * they raise appears where a toast actually appears. The six positions of 02
 * each get their own provider and viewport, all of them on the body — a
 * `fixed` viewport left in the page would measure itself against whichever
 * ancestor happens to establish a containing block.
 *
 * Leaving the panel means leaving its scope, so every toast carries the
 * panel's mode and the strip's brand with it.
 * ------------------------------------------------------------------------- */

const POSITIONS: { id: ToastPosition; label: string }[] = [
  { id: "top-left", label: "Top Left" },
  { id: "top-center", label: "Top Center" },
  { id: "top-right", label: "Top Right" },
  { id: "bottom-left", label: "Bottom Left" },
  { id: "bottom-center", label: "Bottom Center" },
  { id: "bottom-right", label: "Bottom Right" },
];

/** How long a toast stands before it takes itself away. */
const DURATION = 4000;

type Fired = {
  id: number;
  position: ToastPosition;
  variant: ToastVariant;
  title?: string;
  description: string;
  /** 一顆按鈕就只給 label；兩顆的時候再給 dismiss，它會是比較輕的那一顆。 */
  actions?: { label: string; dismiss?: string };
  scope: { className: string; "data-brand": string };
};

const StageContext = React.createContext<(toast: Omit<Fired, "id">) => void>(() => {});

/** True once there is a document to portal into, without setting state in an
 *  effect. */
function useIsClient() {
  return React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

function useScope(dark?: boolean) {
  const brand = useBrand();
  return { className: dark ? "dark" : "light", "data-brand": brand } as const;
}

/** One provider and viewport per position, all on the body. */
function ToastStage({ children }: { children: React.ReactNode }) {
  const isClient = useIsClient();
  const [fired, setFired] = React.useState<Fired[]>([]);
  const nextId = React.useRef(0);

  const fire = React.useCallback((toast: Omit<Fired, "id">) => {
    const id = nextId.current++;
    setFired((all) => [...all, { id, ...toast }]);
  }, []);

  const drop = React.useCallback((id: number) => {
    setFired((all) => all.filter((toast) => toast.id !== id));
  }, []);

  return (
    <>
      <StageContext.Provider value={fire}>{children}</StageContext.Provider>
      {isClient
        ? createPortal(
            <>
              {POSITIONS.map(({ id: position }) => (
                <ToastProvider key={position} duration={DURATION} swipeDirection="right">
                  {fired
                    .filter((toast) => toast.position === position)
                    .map((toast) => (
                      <Toast
                        key={toast.id}
                        variant={toast.variant}
                        {...toast.scope}
                        className={toast.scope.className}
                        onOpenChange={(open) => {
                          if (!open) drop(toast.id);
                        }}
                      >
                        {toast.variant === "simple" ? (
                          <>
                            <ToastDescription>{toast.description}</ToastDescription>
                            {/* 貼片本來就是一條橫的，所以按鈕直接跟在字後面，
                                不包 ToastActions —— 那一列是給卡片用的，它會把
                                按鈕推到下一行去。 */}
                            {toast.actions ? (
                              <ToastAction altText={toast.actions.label} tone="ghost" className="-mr-2 ml-3">
                                {toast.actions.label}
                              </ToastAction>
                            ) : null}
                          </>
                        ) : (
                          <>
                            <ToastMain>
                              <ToastIcon />
                              <ToastBody>
                                <ToastTitle>{toast.title}</ToastTitle>
                                <ToastDescription>{toast.description}</ToastDescription>
                                {toast.actions ? (
                                  <ToastActions>
                                    {/* 兩顆的時候才把主要那顆填滿；只有一顆時沒有
                                        誰比誰重的問題，描邊就夠。 */}
                                    <ToastAction
                                      altText={toast.actions.label}
                                      tone={toast.actions.dismiss ? "solid" : "outline"}
                                    >
                                      {toast.actions.label}
                                    </ToastAction>
                                    {toast.actions.dismiss ? (
                                      <ToastDismiss>{toast.actions.dismiss}</ToastDismiss>
                                    ) : null}
                                  </ToastActions>
                                ) : null}
                              </ToastBody>
                            </ToastMain>
                            <ToastClose />
                          </>
                        )}
                      </Toast>
                    ))}
                  <ToastViewport position={position} />
                </ToastProvider>
              ))}
            </>,
            document.body,
          )
        : null}
    </>
  );
}

/* --------------------------- 01. Semantic Variants --------------------------- */

const SEMANTIC: { variant: Exclude<ToastVariant, "simple">; label: string; title: string; description: string }[] = [
  { variant: "success", label: "Success", title: "Success", description: "Profile updated successfully." },
  { variant: "info", label: "Info", title: "Information", description: "New sync cycle starting." },
  { variant: "warning", label: "Warning", title: "Warning", description: "Storage nearing capacity." },
  { variant: "error", label: "Error", title: "Error", description: "Connection failed. Retry?" },
];

function SemanticDemo({ dark }: { dark?: boolean }) {
  const scope = useScope(dark);
  const fire = React.useContext(StageContext);

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {SEMANTIC.map((item) => (
        <Button
          key={item.variant}
          variant="secondary"
          onClick={() =>
            fire({
              // 998:12018 stacks these at the top of the frame, and that is
              // where a status toast belongs: out of the way of the work.
              position: "top-right",
              variant: item.variant,
              title: item.title,
              description: item.description,
              scope,
            })
          }
        >
          {item.label}
        </Button>
      ))}
    </div>
  );
}

/* -------------------------------- 02. Simple --------------------------------- */

function SimpleDemo({ dark }: { dark?: boolean }) {
  const scope = useScope(dark);
  const fire = React.useContext(StageContext);

  return (
    <div className="flex max-w-[350px] flex-wrap items-center justify-center gap-2">
      {POSITIONS.map((position) => (
        <Button
          key={position.id}
          variant="secondary"
          onClick={() =>
            fire({
              position: position.id,
              variant: "simple",
              description: "Message sent to archives.",
              scope,
            })
          }
        >
          {position.label}
        </Button>
      ))}
    </div>
  );
}

/* ------------------------------ 03. With Actions ------------------------------ */

/* 一顆按鈕是「順手做掉」，兩顆是「做，或不做」。兩顆以上就不該用 Toast 了 ——
 * 貼片幾秒後會自己走掉，需要想一下的選擇放在這裡等於逼人搶時間。 */
const WITH_ACTIONS: { label: string; fire: Omit<Fired, "id" | "scope"> }[] = [
  {
    label: "一顆按鈕",
    fire: {
      position: "top-right",
      variant: "error",
      title: "Sync failed",
      description: "三個檔案沒有上傳成功。",
      actions: { label: "重試" },
    },
  },
  {
    label: "兩顆按鈕",
    fire: {
      position: "top-right",
      variant: "warning",
      title: "已刪除 12 個檔案",
      description: "可以在離開這一頁之前復原。",
      actions: { label: "復原", dismiss: "略過" },
    },
  },
  {
    label: "貼片加按鈕",
    fire: {
      position: "bottom-center",
      variant: "simple",
      description: "訊息已送出",
      actions: { label: "復原" },
    },
  },
];

function ActionsDemo({ dark }: { dark?: boolean }) {
  const scope = useScope(dark);
  const fire = React.useContext(StageContext);

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {WITH_ACTIONS.map((item) => (
        <Button key={item.label} variant="secondary" onClick={() => fire({ ...item.fire, scope })}>
          {item.label}
        </Button>
      ))}
    </div>
  );
}

/* ---------------------------------- Page ------------------------------------- */

const semanticCode = `{/* 四個語意色共用 Alert 的卡片：40 的圖示框、14 bold 標題、12/24 訊息 */}
<ToastProvider duration={4000}>
  <Toast variant="success" onOpenChange={(open) => !open && drop(id)}>
    <ToastMain>
      <ToastIcon />
      <ToastBody>
        <ToastTitle>Success</ToastTitle>
        <ToastDescription>Profile updated successfully.</ToastDescription>
      </ToastBody>
    </ToastMain>
    <ToastClose />
  </Toast>
  <ToastViewport position="top-right" />
</ToastProvider>`;

const simpleCode = `{/* 只有一行字的反色貼片，六個位置各自一個 viewport */}
<ToastProvider duration={4000}>
  <Toast variant="simple">
    <ToastDescription>Message sent to archives.</ToastDescription>
  </Toast>
  <ToastViewport position="top-left" />
</ToastProvider>`;

const actionsCode = `{/* 一顆：描邊就夠，沒有誰比誰重的問題 */}
<Toast variant="error">
  <ToastMain>
    <ToastIcon />
    <ToastBody>
      <ToastTitle>Sync failed</ToastTitle>
      <ToastDescription>三個檔案沒有上傳成功。</ToastDescription>
      <ToastActions>
        <ToastAction altText="重試">重試</ToastAction>
      </ToastActions>
    </ToastBody>
  </ToastMain>
  <ToastClose />
</Toast>

{/* 兩顆：要被按的那顆填滿，另一顆留純文字。
    「不要」那顆是 ToastDismiss（Radix 的 Close），不是第二顆 Action —— 
    拿 Action 當取消，螢幕閱讀器會把它念成一個待辦動作。 */}
<Toast variant="warning">
  <ToastMain>
    <ToastIcon />
    <ToastBody>
      <ToastTitle>已刪除 12 個檔案</ToastTitle>
      <ToastDescription>可以在離開這一頁之前復原。</ToastDescription>
      <ToastActions>
        <ToastAction altText="復原" tone="solid">復原</ToastAction>
        <ToastDismiss>略過</ToastDismiss>
      </ToastActions>
    </ToastBody>
  </ToastMain>
  <ToastClose />
</Toast>

{/* 反色貼片是一條橫的，按鈕直接跟在字後面，不包 ToastActions */}
<Toast variant="simple">
  <ToastDescription>訊息已送出</ToastDescription>
  <ToastAction altText="復原" tone="ghost" className="-mr-2 ml-3">復原</ToastAction>
</Toast>`;

export default function ToastPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Toast</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Toast 用於向使用者提供操作後即時、非阻斷式狀態回饋的懸浮貼片，默默出現在畫面的邊緣，並在設定的時間（例如 3 到 5
            秒）後自動淡出，不佔用任何版面空間。
          </p>
        </header>
      </Reveal>

      {/* Brand switcher + the previews it re-themes */}
      <BrandScope>
        <ToastStage>
          <div className="flex flex-col gap-32">
            <Reveal>
              <ShowcaseSection
                title="01. Semantic Variants"
                code={semanticCode}
                codeFooter="一個語意色一顆按鈕；按下去貼片會從畫面右上角落下，四秒後自己收掉，也可以直接關掉或往右滑走。"
              >
                <PreviewPanel className="min-h-[180px] items-center justify-center">
                  <SemanticDemo />
                </PreviewPanel>
                <PreviewPanel dark className="min-h-[180px] items-center justify-center">
                  <SemanticDemo dark />
                </PreviewPanel>
              </ShowcaseSection>
            </Reveal>

            <Reveal>
              <ShowcaseSection
                title="02. Simple"
                code={simpleCode}
                codeFooter="沒有語意色的版本：一行字的反色貼片，六顆按鈕各自把它送到畫面的一個角落。"
              >
                <PreviewPanel className="min-h-[180px] items-center justify-center">
                  <SimpleDemo />
                </PreviewPanel>
                <PreviewPanel dark className="min-h-[180px] items-center justify-center">
                  <SimpleDemo dark />
                </PreviewPanel>
              </ShowcaseSection>
            </Reveal>

            <Reveal>
              <ShowcaseSection
                title="03. With Actions"
                code={actionsCode}
                codeFooter="一顆按鈕是「順手做掉」，兩顆是「做，或不做」。再多就不該用 Toast —— 貼片幾秒後會自己走掉，需要想一下的選擇放在這裡等於逼人搶時間。"
              >
                <PreviewPanel className="min-h-[180px] items-center justify-center">
                  <ActionsDemo />
                </PreviewPanel>
                <PreviewPanel dark className="min-h-[180px] items-center justify-center">
                  <ActionsDemo dark />
                </PreviewPanel>
              </ShowcaseSection>
            </Reveal>
          </div>
        </ToastStage>
      </BrandScope>

      <Reveal>
        <PropsTable of={["ToastProvider", "ToastViewport", "Toast", "ToastIcon", "ToastAction", "ToastDismiss"]} />
      </Reveal>
    </div>
  );
}
