"use client";

import { useState } from "react";
import { ThemeToggle, type ThemeValue } from "@/registry/syncai/ui/theme-toggle";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2718:2 — Theme Toggle（2718:351）：type Segmented／Menu。示範只記下選擇，不會真的切換網站主題。浮層掛進面板裡的 PortalHost，才吃得到該面板的主題。 */

function PortalHost({ children }: { children: (container: HTMLDivElement | null) => React.ReactNode }) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  return (
    <>
      <div ref={setContainer} />
      {children(container)}
    </>
  );
}

const NAMES: Record<ThemeValue, string> = { light: "Light", system: "Match system", dark: "Dark" };

function Demo({ type, container }: { type: "segmented" | "menu"; container?: HTMLDivElement | null }) {
  const [theme, setTheme] = useState<ThemeValue>("system");
  return (
    <div className="flex flex-col items-center gap-3">
      <ThemeToggle type={type} value={theme} onValueChange={setTheme} container={container} />
      <p className="text-[12px] text-(--text-secondary)">{NAMES[theme]}</p>
    </div>
  );
}

export default function ThemeTogglePage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">
            Theme Toggle
          </h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Theme Toggle 讓使用者在淺色、跟隨系統與深色之間選擇外觀，設定頁用三段圖示的 Segmented，Top Bar
            最右側用一顆點開後列出三個選項的圖示按鈕，只有一個開關時請改用 Switch。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Segmented"
            code={`const { theme, setTheme } = useTheme(); // next-themes

<ThemeToggle value={theme} onValueChange={setTheme} />`}
            codeFooter="外框和選取樣式就是 Segmented，三段各 28 見方。左右方向鍵切換，整組只佔一個 Tab 停點。"
          >
            <PreviewPanel>
              <Demo type="segmented" />
            </PreviewPanel>
            <PreviewPanel dark>
              <Demo type="segmented" />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Menu"
            code={`<ThemeToggle type="menu" value={theme} onValueChange={setTheme} />`}
            codeFooter="按鈕是 36 的 Secondary 圖示鈕，圖示跟著目前的選擇換；選單就是 Dropdown 的 Radio 列。"
          >
            <PreviewPanel className="min-h-[220px] items-start pt-12">
              <PortalHost>{(container) => <Demo type="menu" container={container} />}</PortalHost>
            </PreviewPanel>
            <PreviewPanel dark className="min-h-[220px] items-start pt-12">
              <PortalHost>{(container) => <Demo type="menu" container={container} />}</PortalHost>
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["ThemeToggle"]} />
      </Reveal>
    </div>
  );
}
