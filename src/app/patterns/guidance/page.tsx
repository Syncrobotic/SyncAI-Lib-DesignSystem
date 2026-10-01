"use client";

import * as React from "react";
import { Search, Share2, Upload } from "lucide-react";
import { Alert, AlertBody, AlertDescription, AlertIcon, AlertMain, AlertTitle } from "@/registry/syncai/ui/alert";
import { Button } from "@/registry/syncai/ui/button";
import { Popover, PopoverAnchor, PopoverContent } from "@/registry/syncai/ui/popover";
import { Stepper, StepperContent, StepperItem, StepperTitle } from "@/registry/syncai/ui/stepper";
import { BrandScope, useBrand } from "@/components/components/brand-tabs";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { patternPage } from "@/components/patterns/patterns";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Patterns > 引導與教學.
 *
 * 帶人走一遍的兩種尺度：第一次來的人要知道整段路怎麼走，已經在用的人只要知道
 * 新的那一顆按鈕在哪裡。兩段回答的是同一個問題 —— 這裡怎麼用 —— 差別是一次
 * 講完整段，還是站在原地指一下。
 *
 * 用的都是現成的元件 —— Stepper、Popover（PopoverAnchor）、Button、Alert。
 * ------------------------------------------------------------------------- */

/** Everything that portals out of the page takes the strip's brand with it. */
function useBrandProps() {
  const brand = useBrand();
  return { "data-brand": brand } as const;
}

/* ------------------------------ 01. Onboarding ------------------------------ */

const STEPS = [
  { title: "建立第一個資料夾", body: "把檔案分門別類，之後才找得到。可以先開一個「工作」。" },
  { title: "上傳檔案", body: "拖進來就會開始上傳，單檔最大 10 MB。" },
  { title: "邀請夥伴", body: "輸入 email 就能共用整個資料夾，權限可以只給檢視。" },
];

function OnboardingDemo() {
  const [step, setStep] = React.useState(0);
  const [finished, setFinished] = React.useState(false);

  return (
    <div className="flex w-full max-w-[560px] flex-col gap-6">
      {/* 第一次來的人要知道總共幾步、現在第幾步，以及可以不玩 —— 少了最後那一
          項，引導就變成擋路的東西。 */}
      <Stepper aria-label="開始使用雲端硬碟">
        {STEPS.map((item, index) => (
          <StepperItem
            key={item.title}
            step={index + 1}
            status={finished || index < step ? "completed" : index === step ? "current" : "upcoming"}
            selected={!finished && index === step}
            // 走過的那幾步才回得去，還沒走到的不能跳。
            onClick={index < step || finished ? () => setStep(index) : undefined}
          >
            <StepperContent>
              <StepperTitle>{item.title}</StepperTitle>
            </StepperContent>
          </StepperItem>
        ))}
      </Stepper>

      {finished ? (
        <Alert variant="success">
          <AlertMain>
            <AlertIcon />
            <AlertBody>
              <AlertTitle>設定完成</AlertTitle>
              <AlertDescription>這三步之後隨時可以在「說明」裡再看一次。</AlertDescription>
            </AlertBody>
          </AlertMain>
        </Alert>
      ) : (
        <div className="flex flex-col gap-2">
          <p className="font-sans text-[14px]/[22px] font-bold text-(--fc-anchor-grey)">{STEPS[step].title}</p>
          <p className="text-base leading-[1.6] text-(--fc-body)">{STEPS[step].body}</p>
        </div>
      )}

      <div className="flex items-center justify-between gap-3 border-t border-(--fc-hairline) pt-6">
        {/* 略過永遠在，而且不是主要動作。 */}
        <Button
          variant="ghost"
          onClick={() => {
            setFinished(false);
            setStep(0);
          }}
        >
          {finished ? "再看一次" : "略過"}
        </Button>
        <div className="flex items-center gap-3">
          {step > 0 && !finished ? (
            <Button variant="secondary" onClick={() => setStep(step - 1)}>
              上一步
            </Button>
          ) : null}
          {finished ? null : (
            <Button onClick={() => (step === STEPS.length - 1 ? setFinished(true) : setStep(step + 1))}>
              {step === STEPS.length - 1 ? "完成" : "下一步"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ----------------------------- 02. Feature Tours ---------------------------- */

const TOUR = [
  { label: "上傳", icon: Upload, title: "從這裡上傳", body: "按一下選檔案，或直接把檔案拖進畫面任何地方。" },
  { label: "分享", icon: Share2, title: "分享給別人", body: "產生連結，或指定 email —— 兩種都可以隨時收回。" },
  { label: "搜尋", icon: Search, title: "找不到就用搜尋", body: "檔名、資料夾名、甚至 PDF 裡的字都找得到。" },
];

function FeatureTourDemo() {
  const brandProps = useBrandProps();
  // null 表示沒有在導覽。
  const [spot, setSpot] = React.useState<number | null>(null);

  return (
    <div className="flex w-full max-w-[560px] flex-col items-center gap-6">
      {/* 一排真的按得到的工具列 —— 導覽要指著實際的東西，不然講的是空話。 */}
      <div className="flex items-center gap-2 rounded-sm border border-(--fc-hairline) p-2">
        {TOUR.map((item, index) => {
          const Icon = item.icon;
          const active = spot === index;
          return (
            <Popover key={item.label} open={active} onOpenChange={(open) => (open ? null : setSpot(null))}>
              <PopoverAnchor asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  // 導覽當下的那一顆要被挑出來，不然使用者得自己對照文字找。
                  className={cn(active && "ring-2 ring-primary ring-offset-2")}
                >
                  <Icon aria-hidden="true" />
                  {item.label}
                </Button>
              </PopoverAnchor>
              <PopoverContent
                side="bottom"
                align="center"
                className="w-[280px] p-4"
                // 導覽是用看的，不是用填的：游標不必被抓進氣泡裡。
                onOpenAutoFocus={(event) => event.preventDefault()}
                {...brandProps}
              >
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1">
                    <p className="font-sans text-[14px]/[22px] font-bold text-(--fc-anchor-grey)">{item.title}</p>
                    <p className="font-sans text-[12px]/[20px] text-(--fc-body)">{item.body}</p>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    {/* 走到第幾站要說出來，使用者才知道還要多久。 */}
                    <span className="font-sans text-[12px]/[20px] text-(--fc-body)">
                      {index + 1} / {TOUR.length}
                    </span>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm" onClick={() => setSpot(null)}>
                        略過
                      </Button>
                      <Button size="sm" onClick={() => setSpot(index === TOUR.length - 1 ? null : index + 1)}>
                        {index === TOUR.length - 1 ? "知道了" : "下一步"}
                      </Button>
                    </div>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          );
        })}
      </div>

      {/* 氣泡是 portal 出去的，不會把框撐開，也不會把底下的東西推開 —— 導覽
          開始時自己讓出它的位置，按鈕才不會被蓋住，框也才不必平時空著等。 */}
      {spot !== null ? <div aria-hidden="true" className="h-[120px] shrink-0" /> : null}

      <Button variant="secondary" onClick={() => setSpot(0)}>
        {spot === null ? "開始導覽" : "重新開始"}
      </Button>
    </div>
  );
}

/* ---------------------------------- Code ------------------------------------ */

const onboardingCode = `{/* 總共幾步、現在第幾步，以及可以不玩 */}
<Stepper aria-label="開始使用雲端硬碟">
  {STEPS.map((item, i) => (
    <StepperItem
      key={item.title}
      step={i + 1}
      status={i < step ? "completed" : i === step ? "current" : "upcoming"}
      selected={i === step}
      onClick={i < step ? () => setStep(i) : undefined}   {/* 走過的才回得去 */}
    >
      <StepperContent><StepperTitle>{item.title}</StepperTitle></StepperContent>
    </StepperItem>
  ))}
</Stepper>

{/* 說明跟著步驟走，走完換成一則收尾的 Alert —— 不然使用者不知道做完了沒有 */}
{finished ? (
  <Alert variant="success">
    <AlertMain>
      <AlertIcon />
      <AlertBody>
        <AlertTitle>設定完成</AlertTitle>
        <AlertDescription>這三步之後隨時可以在「說明」裡再看一次。</AlertDescription>
      </AlertBody>
    </AlertMain>
  </Alert>
) : (
  <><p>{STEPS[step].title}</p><p>{STEPS[step].body}</p></>
)}

{/* 略過永遠在，而且不是主要動作；主要動作在右邊 */}
<Button variant="ghost">略過</Button>
<Button onClick={() => (step === STEPS.length - 1 ? setFinished(true) : setStep(step + 1))}>
  {step === STEPS.length - 1 ? "完成" : "下一步"}
</Button>`;

const tourCode = `{/* 氣泡掛在真的按得到的那顆按鈕上（PopoverAnchor），不是浮在半空 */}
<Popover open={spot === i} onOpenChange={(open) => (open ? null : setSpot(null))}>
  <PopoverAnchor asChild>
    <Button
      variant="ghost"
      size="sm"
      {/* 當下的那一顆亮起來，不然使用者得自己對照文字找 */}
      className={cn(active && "ring-2 ring-primary ring-offset-2")}
    >
      <Icon />{item.label}
    </Button>
  </PopoverAnchor>
  <PopoverContent
    side="bottom"
    align="center"
    onOpenAutoFocus={(e) => e.preventDefault()}   {/* 導覽是用看的，不是用填的 */}
  >
    <p>{item.title}</p>
    <p>{item.body}</p>
    <span>{i + 1} / {TOUR.length}</span>          {/* 還要多久，要說出來 */}
    <Button variant="ghost" size="sm" onClick={() => setSpot(null)}>略過</Button>
    <Button size="sm" onClick={() => setSpot(i === TOUR.length - 1 ? null : i + 1)}>
      {i === TOUR.length - 1 ? "知道了" : "下一步"}
    </Button>
  </PopoverContent>
</Popover>`;

/* ---------------------------------- Page ------------------------------------ */

export default function GuidancePatternPage() {
  // 名字與說明都住在 patterns.ts，側邊欄與索引卡片讀的是同一份。
  const { label, blurb } = patternPage("guidance");

  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">{label}</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">{blurb}</p>
        </header>
      </Reveal>

      <BrandScope>
        <div className="flex flex-col gap-32">
          <Reveal>
            <div id="onboarding" className="scroll-mt-24">
              <ShowcaseSection
                title="01. Onboarding"
                uses={["Stepper", "Button", "Inline Alert"]}
                code={onboardingCode}
                codeFooter="第一次來的人給整段流程：走到哪一步看得見，走過的回得去，隨時能略過，走完要有一句話收尾 —— 不然使用者不知道自己做完了沒有。"
                previewClassName="sm:grid-cols-1"
              >
                <PreviewPanel className="min-h-[300px] items-start justify-center">
                  <OnboardingDemo />
                </PreviewPanel>
              </ShowcaseSection>
            </div>
          </Reveal>

          <Reveal>
            <div id="feature-tours" className="scroll-mt-24">
              <ShowcaseSection
                title="02. Feature Tours"
                uses={["Popover", "Stepper", "Button"]}
                code={tourCode}
                codeFooter="已經在用的人只要知道新的那一顆在哪裡：氣泡直接指著那顆按鈕，一次講一件事，當下那顆亮起來，並且說清楚走到第幾站、還能不能不看。"
                previewClassName="sm:grid-cols-1"
              >
                <PreviewPanel className="min-h-[220px] items-center justify-center">
                  <FeatureTourDemo />
                </PreviewPanel>
              </ShowcaseSection>
            </div>
          </Reveal>
        </div>
      </BrandScope>
    </div>
  );
}
