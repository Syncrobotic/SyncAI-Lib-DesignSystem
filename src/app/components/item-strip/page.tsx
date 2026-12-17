"use client";

import { useState } from "react";
import { ItemStrip, type ItemStripItem, type ItemStripState } from "@/registry/syncai/ui/item-strip";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2912:6 — Item Strip（2912:311），從程式碼畫回 Figma；箭頭是 Ghost Button，提示是 Tooltip。 */

type C = HTMLElement | null;

function PortalHost({ children }: { children: (container: C) => React.ReactNode }) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  return (
    <>
      {children(container)}
      <div ref={setContainer} />
    </>
  );
}

// 狀態錯開配：前面多半做完、中間幾題改過、後面還沒開始。
const stateAt = (i: number, n: number): ItemStripState =>
  i < n * 0.4 ? (i % 5 === 3 ? "changed" : "done") : i < n * 0.55 ? "changed" : "untouched";
const make = (n: number, label: (i: number) => string): ItemStripItem[] =>
  Array.from({ length: n }, (_, i) => ({ key: `q${i + 1}`, label: label(i), state: stateAt(i, n) }));

function Demo({
  n,
  start,
  label = (i) => `Question ${i + 1}`,
  container,
  ...rest
}: {
  n: number;
  start: number;
  label?: (i: number) => string;
  container: C;
} & Partial<React.ComponentProps<typeof ItemStrip>>) {
  const [items] = useState(() => make(n, label));
  const [current, setCurrent] = useState(items[start].key);
  return (
    <div className="w-full max-w-[480px]">
      <ItemStrip items={items} current={current} onCurrentChange={setCurrent} container={container} {...rest} />
    </div>
  );
}

const SECTIONS = [
  {
    title: "01. Default",
    code: `<ItemStrip items={items} current={current} onCurrentChange={setCurrent} keys={{ previous: "[", next: "]" }} />`,
    footer: "綠色是做完、黃色是改過、灰色是還沒開始，目前這一項是比較高的深色條；給了 keys 就能在整頁用 [ ] 切換，打字時不會觸發。",
    demo: (c: C) => (
      <Demo
        n={12}
        start={3}
        container={c}
        keys={{ previous: "[", next: "]" }}
        labels={{ position: (n, total) => `Question ${n} / ${total}` }}
      />
    ),
  },
  {
    title: "02. Two",
    code: `<ItemStrip items={[front, back]} … />`,
    footer: "兩項時每段各佔一半，高度和五十項時一樣；只有一項時整條不顯示。",
    demo: (c: C) => <Demo n={2} start={0} label={(i) => (i ? "Back side" : "Front side")} container={c} />,
  },
  {
    title: "03. Many",
    code: `<ItemStrip items={fiftyObjects} … />`,
    footer: "五十項時每段變得很細，用來一眼看出進度和用滑鼠跳轉；Tab 只停一次，進來之後用左右鍵、Home、End 移動。",
    demo: (c: C) => <Demo n={50} start={21} label={(i) => `Object ${i + 1}`} container={c} />,
  },
  {
    title: "04. Zh tw",
    code: `labels={{ position: (n, total) => \`第 \${n} 題，共 \${total} 題\`, … }}`,
    footer: "所有文字都從 labels 進來，包含每一段的名稱和三種狀態。",
    demo: (c: C) => (
      <Demo
        n={8}
        start={2}
        label={(i) => `第 ${i + 1} 題`}
        container={c}
        locale="zh-TW"
        labels={{
          strip: "題目",
          previous: "上一題",
          next: "下一題",
          position: (n, total) => `第 ${n} 題，共 ${total} 題`,
          done: "已完成",
          changed: "已修改",
          untouched: "未開始",
        }}
      />
    ),
  },
];

export default function ItemStripPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Item Strip</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Item Strip 用前後箭頭和一排依狀態上色的小段，在同一個任務的各個項目之間移動，不管有兩項還是五十項都維持一樣的高度。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        {SECTIONS.map((s) => (
          <Reveal key={s.title}>
            <ShowcaseSection title={s.title} code={s.code} codeFooter={s.footer}>
              <PreviewPanel>
                <PortalHost>{s.demo}</PortalHost>
              </PreviewPanel>
              <PreviewPanel dark>
                <PortalHost>{s.demo}</PortalHost>
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <PropsTable of={["ItemStrip"]} />
      </Reveal>
    </div>
  );
}
