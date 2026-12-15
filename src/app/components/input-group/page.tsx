"use client";

import { useState } from "react";
import { Copy, Eye, EyeOff, Search, X } from "lucide-react";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/registry/syncai/ui/input-group";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2720:2 — Input Group（2720:265）。 */

function SearchField({ invalid = false, disabled = false }: { invalid?: boolean; disabled?: boolean }) {
  const [value, setValue] = useState("north gate");
  return (
    <InputGroup>
      <InputGroupAddon>
        <Search />
      </InputGroupAddon>
      <InputGroupInput
        type="search"
        aria-label="搜尋"
        placeholder="搜尋機器人或區域"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        aria-invalid={invalid || undefined}
        disabled={disabled}
      />
      {value && !disabled ? (
        <InputGroupButton aria-label="清除" onClick={() => setValue("")}>
          <X />
        </InputGroupButton>
      ) : null}
    </InputGroup>
  );
}

function StatesDemo() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-4">
      <SearchField />
      <SearchField invalid />
      <SearchField disabled />
    </div>
  );
}

function PasswordField() {
  const [shown, setShown] = useState(false);
  return (
    <InputGroup>
      <InputGroupInput type={shown ? "text" : "password"} aria-label="密碼" placeholder="輸入密碼" defaultValue="patrol-2026" />
      <InputGroupButton aria-label={shown ? "隱藏密碼" : "顯示密碼"} aria-pressed={shown} onClick={() => setShown((s) => !s)}>
        {shown ? <EyeOff /> : <Eye />}
      </InputGroupButton>
    </InputGroup>
  );
}

function ExamplesDemo() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-4">
      <PasswordField />
      <InputGroup>
        <InputGroupInput type="number" aria-label="距離" placeholder="0" defaultValue={120} />
        <InputGroupAddon>m</InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput aria-label="主機名稱" defaultValue="robot-7f3a.local" readOnly />
        <InputGroupButton onClick={() => navigator.clipboard?.writeText("robot-7f3a.local")}>
          <Copy />
          <span>Copy</span>
        </InputGroupButton>
      </InputGroup>
    </div>
  );
}

export default function InputGroupPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Input Group</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Input Group 在輸入框的邊緣放圖示、單位或按鈕，例如搜尋的放大鏡與清除、密碼的顯示切換、數值後面的單位。外框、聚焦與錯誤由整組一起畫，所以裡面放什麼都不會破壞輸入框的樣子。逐步加減數字請用 Number Input。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. States"
            code={`<InputGroup>\n  <InputGroupAddon><Search /></InputGroupAddon>\n  <InputGroupInput type="search" aria-label="搜尋" placeholder="搜尋機器人或區域" … />\n  <InputGroupButton aria-label="清除" onClick={clear}>\n    <X />\n  </InputGroupButton>\n</InputGroup>\n\n{/* 錯誤與停用都寫在 input 上，整組跟著變 */}\n<InputGroupInput aria-invalid />\n<InputGroupInput disabled />`}
            codeFooter="跟 Input 同一個外框：高 40、圓角 8。一定要給 placeholder：按清除鈕之後欄位是空的，要靠它告訴使用者這格可以輸入什麼。聚焦、錯誤與停用由群組讀裡面那個 input 的狀態來畫，所以只要照平常的寫法標在 input 上。"
          >
            <PreviewPanel>
              <StatesDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <StatesDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Addons"
            code={`{/* 密碼 */}\n<InputGroup>\n  <InputGroupInput type="password" aria-label="密碼" />\n  <InputGroupButton aria-label="顯示密碼"><Eye /></InputGroupButton>\n</InputGroup>\n\n{/* 單位：放在數值後面 */}\n<InputGroup>\n  <InputGroupInput type="number" aria-label="距離" />\n  <InputGroupAddon>m</InputGroupAddon>\n</InputGroup>\n\n{/* 有字的按鈕：字包在 span 裡 */}\n<InputGroup>\n  <InputGroupInput readOnly … />\n  <InputGroupButton><Copy /><span>Copy</span></InputGroupButton>\n</InputGroup>`}
            codeFooter="框內的按鈕 36 見方、圓角 4（觸控介面要 44），只有圖示的一定要給 aria-label。有字的按鈕用品牌色 Bold 12。"
          >
            <PreviewPanel>
              <ExamplesDemo />
            </PreviewPanel>
            <PreviewPanel dark>
              <ExamplesDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["InputGroup", "InputGroupInput", "InputGroupAddon", "InputGroupButton"]} />
      </Reveal>
    </div>
  );
}
