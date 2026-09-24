"use client";

import { useEffect, useState } from "react";
import { useThemeClass } from "@/components/home/use-theme-class";
import { Badge } from "@/registry/syncai/ui/badge";
import { Button } from "@/registry/syncai/ui/button";
import { Checkbox } from "@/registry/syncai/ui/checkbox";
import { Slider } from "@/registry/syncai/ui/slider";
import { Switch } from "@/registry/syncai/ui/switch";

/* 「動態色彩系統」那張卡的內容。
 *
 * 本來是一排讓人自己切品牌的分段控制加三顆寫死色碼的圓點 —— 說了「品牌個性輕鬆
 * 轉換」，但畫面上沒有任何東西在轉換。這裡改成放一組真的元件（按鈕、徽章、開關、
 * 勾選框、滑桿）跟著三個品牌輪播換色：這個系統最少見的能力，就讓它自己演。
 *
 * 兩個機制疊在一起才會動：
 *
 * 1. data-brand —— 站上原本就有（見 globals.css 的 Active brand），重新指向那個
 *    品牌的 --brand-active / --brand-btn-*。
 * 2. .light / .dark —— 元件的品牌色 token（--primary、--cb-checked-*、--sw-* …）
 *    是宣告在 .light 與 .dark 兩個區塊裡的；自訂屬性在「宣告的地方」就解析完，
 *    所以只有這兩份會在 [data-brand] 底下重新解析，:root 那份不會（那正是文件站
 *    的導覽列不會跟著換色的原因）。少了這個 class，卡片裡的元件會全部停在
 *    Syncrobotic。
 *
 * 主題是直接從 <html> 的 class 讀的，不是 next-themes 的 resolvedTheme：量過，
 * 當使用者的主題就是預設值（light）時 next-themes 不會再推一次 context，
 * resolvedTheme 一直是 undefined，只有切到 dark 才拿得到值 —— 那樣亮色模式下這
 * 張卡就永遠停在 Syncrobotic。<html> 的 class 是它自己在維護的，看那個最準。
 *
 * 伺服器端沒有 class 可讀，所以 server snapshot 回 undefined：那一瞬間元件吃的是
 * :root，也就是 Syncrobotic —— 輪播的第一個品牌，畫面不會跳。 */

const BRANDS = [
  { id: "syncrobotic", label: "SYNCROBOTIC" },
  { id: "orbie", label: "ORBIE" },
  { id: "localmind", label: "LOCALMIND" },
] as const;

const INTERVAL = 2600;

export function BrandCycle() {
  const [index, setIndex] = useState(0);
  const theme = useThemeClass();

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setIndex((value) => (value + 1) % BRANDS.length), INTERVAL);
    return () => clearInterval(timer);
  }, []);

  const brand = BRANDS[index];

  return (
    <div
      data-brand={brand.id}
      className={theme}
    >
      {/* 這一組是展示品：不接任何行為，也不該進 tab 順序 —— 讀者要的不是在首頁
          按一顆沒有作用的按鈕。inert 一次把點擊與焦點都關掉。 */}
      <div inert className="flex flex-col gap-5 text-(--text-primary)">
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm">主要動作</Button>
          <Button size="sm" variant="secondary">
            次要
          </Button>
          <Badge variant="primary" tone="soft" size="sm" shape="rounded">
            Beta
          </Badge>
        </div>

        <div className="flex items-center gap-5">
          <Switch defaultChecked aria-label="開關" />
          <Checkbox defaultChecked aria-label="勾選框" />
          <Slider defaultValue={[64]} aria-label="滑桿" className="min-w-0 flex-1" />
        </div>

        <div className="flex items-center gap-4">
          {["bg-(--brand-btn-from)", "bg-(--brand-btn-mid)", "bg-(--brand-btn-to)"].map((fill) => (
            <span
              key={fill}
              className={`size-9 rounded-full shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),0_2px_4px_-2px_rgba(0,0,0,0.1)] transition-colors duration-500 ease-standard motion-reduce:transition-none ${fill}`}
            />
          ))}
          <p
            aria-live="polite"
            className="font-sans text-[10px] font-bold tracking-[1.2px] text-(--text-secondary)"
          >
            {brand.label}
          </p>
        </div>
      </div>
    </div>
  );
}
