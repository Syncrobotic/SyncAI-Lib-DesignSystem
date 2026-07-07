"use client";

import { useState } from "react";
import {
  Alert,
  AlertAction,
  AlertActions,
  AlertBody,
  AlertClose,
  AlertDescription,
  AlertIcon,
  AlertTitle,
  type AlertVariant,
} from "@/registry/syncai/ui/alert";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { Reveal } from "@/components/motion/reveal";

/* --------------------------------- 01. Status Variants --------------------------------- */

const statusVariants: { variant: AlertVariant; title: string }[] = [
  { variant: "info", title: "New sync cycle starting shortly." },
  { variant: "success", title: "Profile updated successfully." },
  { variant: "warning", title: "Storage is nearing capacity." },
  { variant: "error", title: "Connection to Core-X failed." },
  { variant: "neutral", title: "Scheduled maintenance tonight at 02:00." },
];

function StatusVariantsDemo() {
  return (
    <div className="flex w-full flex-col gap-3">
      {statusVariants.map((s) => (
        <Alert key={s.variant} variant={s.variant}>
          <AlertIcon />
          <AlertTitle>{s.title}</AlertTitle>
        </Alert>
      ))}
    </div>
  );
}

/* ---------------------------- 02. With Title + Description ---------------------------- */

function TitleDescriptionDemo() {
  return (
    <div className="flex w-full flex-col gap-3">
      <Alert variant="warning">
        <AlertIcon />
        <AlertBody>
          <AlertTitle>Storage nearing capacity</AlertTitle>
          <AlertDescription>目前已使用 92% 的儲存空間，請盡快清理舊有的錄影檔案以避免資料寫入中斷。</AlertDescription>
        </AlertBody>
      </Alert>
      <Alert variant="error">
        <AlertIcon />
        <AlertBody>
          <AlertTitle>Connection failed</AlertTitle>
          <AlertDescription>無法連線至 Core-X 主機，系統將於 30 秒後自動重試連線。</AlertDescription>
        </AlertBody>
      </Alert>
    </div>
  );
}

/* --------------------------------------- 03. With Actions --------------------------------------- */

function WithActionsDemo() {
  return (
    <Alert variant="info" className="w-full">
      <AlertIcon />
      <AlertBody>
        <AlertTitle>New sync cycle available</AlertTitle>
        <AlertDescription>偵測到新的韌體版本，建議立即同步以套用最新的安全性修補程式。</AlertDescription>
        <AlertActions>
          <AlertAction>Sync Now</AlertAction>
          <AlertAction>Learn More</AlertAction>
        </AlertActions>
      </AlertBody>
    </Alert>
  );
}

/* ---------------------------------------- 04. Dismissible ---------------------------------------- */

type DismissibleAlert = { id: number; variant: AlertVariant; title: string; description: string };

const initialDismissible: DismissibleAlert[] = [
  { id: 1, variant: "success", title: "Deployment complete", description: "VECTOR-01 已成功部署至 Sector-G。" },
  { id: 2, variant: "info", title: "Backup scheduled", description: "下一次自動備份將於今晚 23:00 進行。" },
];

function DismissibleDemo() {
  const [alerts, setAlerts] = useState(initialDismissible);

  return (
    <div className="flex w-full flex-col gap-3">
      {alerts.length === 0 ? (
        <p className="font-ui text-sm text-muted-foreground">All alerts dismissed.</p>
      ) : (
        alerts.map((a) => (
          <Alert key={a.id} variant={a.variant}>
            <AlertIcon />
            <AlertBody>
              <AlertTitle>{a.title}</AlertTitle>
              <AlertDescription>{a.description}</AlertDescription>
            </AlertBody>
            <AlertClose onClick={() => setAlerts((prev) => prev.filter((it) => it.id !== a.id))} />
          </Alert>
        ))
      )}
    </div>
  );
}

/* -------------------------------------- 05. Soft vs Solid -------------------------------------- */

function SoftVsSolidDemo() {
  return (
    <div className="flex w-full flex-col gap-3">
      <Alert variant="success" tone="soft">
        <AlertIcon />
        <AlertTitle>Soft — tinted background</AlertTitle>
      </Alert>
      <Alert variant="success" tone="solid">
        <AlertIcon />
        <AlertTitle>Solid — filled background</AlertTitle>
      </Alert>
    </div>
  );
}

/* --------------------------------------------- Page --------------------------------------------- */

export default function InlineAlertPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      {/* Page header */}
      <Reveal>
        <header className="flex flex-col gap-5">
          <p className="font-ui text-xs font-bold uppercase tracking-[2.4px] text-(--fc-eyebrow)">
            Components &gt; <span>Inline Alert</span>
          </p>
          <h1 className="font-brand text-6xl font-black tracking-[2px] text-(--fc-anchor-grey)">Inline Alert</h1>
          <p className="max-w-prose text-lg leading-[1.6] text-(--fc-body)">
            Inline Alert
            用於在頁面內容中就地顯示狀態訊息，例如表單驗證、頁面級通知或段落提示，與浮動於畫面邊緣、會自動淡出的
            Toast 不同，Inline Alert 會持續佔用版面空間，直到使用者手動關閉或內容狀態改變為止。
          </p>
        </header>
      </Reveal>

      {/* Showcase sections */}
      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Status Variants"
            code={`<Alert variant="info">\n  <AlertIcon />\n  <AlertTitle>New sync cycle starting shortly.</AlertTitle>\n</Alert>\n<Alert variant="success">...</Alert>\n<Alert variant="warning">...</Alert>\n<Alert variant="error">...</Alert>\n<Alert variant="neutral">...</Alert>`}
          >
            <PreviewPanel className="items-stretch">
              <StatusVariantsDemo />
            </PreviewPanel>
            <PreviewPanel dark className="items-stretch">
              <StatusVariantsDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. With Title + Description"
            code={`<Alert variant="warning">\n  <AlertIcon />\n  <AlertBody>\n    <AlertTitle>Storage nearing capacity</AlertTitle>\n    <AlertDescription>目前已使用 92% 的儲存空間...</AlertDescription>\n  </AlertBody>\n</Alert>`}
          >
            <PreviewPanel className="items-stretch">
              <TitleDescriptionDemo />
            </PreviewPanel>
            <PreviewPanel dark className="items-stretch">
              <TitleDescriptionDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="03. With Actions"
            code={`<Alert variant="info">\n  <AlertIcon />\n  <AlertBody>\n    <AlertTitle>New sync cycle available</AlertTitle>\n    <AlertDescription>偵測到新的韌體版本...</AlertDescription>\n    <AlertActions>\n      <AlertAction>Sync Now</AlertAction>\n      <AlertAction>Learn More</AlertAction>\n    </AlertActions>\n  </AlertBody>\n</Alert>`}
          >
            <PreviewPanel className="items-stretch">
              <WithActionsDemo />
            </PreviewPanel>
            <PreviewPanel dark className="items-stretch">
              <WithActionsDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="04. Dismissible"
            code={`const [alerts, setAlerts] = useState(initialAlerts);\n\n<Alert variant={a.variant}>\n  <AlertIcon />\n  <AlertBody>\n    <AlertTitle>{a.title}</AlertTitle>\n    <AlertDescription>{a.description}</AlertDescription>\n  </AlertBody>\n  <AlertClose onClick={() => setAlerts((prev) => prev.filter((it) => it.id !== a.id))} />\n</Alert>`}
          >
            <PreviewPanel className="items-stretch">
              <DismissibleDemo />
            </PreviewPanel>
            <PreviewPanel dark className="items-stretch">
              <DismissibleDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="05. Soft vs Solid"
            code={`<Alert variant="success" tone="soft">\n  <AlertIcon />\n  <AlertTitle>Soft — tinted background</AlertTitle>\n</Alert>\n<Alert variant="success" tone="solid">\n  <AlertIcon />\n  <AlertTitle>Solid — filled background</AlertTitle>\n</Alert>`}
          >
            <PreviewPanel className="items-stretch">
              <SoftVsSolidDemo />
            </PreviewPanel>
            <PreviewPanel dark className="items-stretch">
              <SoftVsSolidDemo />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>
    </div>
  );
}
