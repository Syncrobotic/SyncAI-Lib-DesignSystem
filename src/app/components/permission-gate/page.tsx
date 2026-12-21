"use client";

import * as React from "react";
import { Plus, Trash2 } from "lucide-react";
import { PermissionGate, permissionsFrom } from "@/registry/syncai/ui/permission-gate";
import { Button } from "@/registry/syncai/ui/button";
import { Field, fieldControlProps } from "@/registry/syncai/ui/field";
import { Input } from "@/registry/syncai/ui/input";
import {
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
} from "@/registry/syncai/ui/description-list";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2926:220 — Permission Gate（2926:484），從程式碼畫回 Figma；停用提示是 Tooltip，禁止頁是 Empty State。 */

/* A member of the project: may read and add devices, not remove them or change settings. */
const can = permissionsFrom(["devices:read", "devices:create", "settings:read"]);

/* The tooltip portals into this, inside the preview panel, so it keeps the panel's theme. */
function PortalHost({ children }: { children: (container: HTMLDivElement | null) => React.ReactNode }) {
  const [container, setContainer] = React.useState<HTMLDivElement | null>(null);
  return (
    <>
      <div ref={setContainer} />
      {children(container)}
    </>
  );
}

const SITE = [
  { term: "Name", value: "Taipei DC" },
  { term: "Time zone", value: "Asia/Taipei" },
  { term: "Data retention", value: "90 days" },
];

function SiteForm() {
  return (
    <div className="flex w-full max-w-[360px] flex-col gap-4">
      {SITE.map((f) => (
        <Field key={f.term} id={`site-${f.term}`} label={f.term}>
          <Input {...fieldControlProps(`site-${f.term}`)} defaultValue={f.value} />
        </Field>
      ))}
      <Button className="self-start">Save</Button>
    </div>
  );
}

function Disabled({ container, zh }: { container: HTMLDivElement | null; zh?: boolean }) {
  return (
    <div className="flex flex-wrap gap-3">
      <PermissionGate can={can} permission="devices:create" mode="disabled" container={container}>
        <Button>
          <Plus aria-hidden="true" />
          {zh ? "新增裝置" : "Add device"}
        </Button>
      </PermissionGate>
      <PermissionGate
        can={can}
        permission="devices:delete"
        mode="disabled"
        reason={zh ? "只有專案管理員或擁有者可以移除裝置。" : "Only a project admin or owner can remove devices."}
        container={container}
      >
        <Button variant="destructive">
          <Trash2 aria-hidden="true" />
          {zh ? "移除裝置" : "Remove device"}
        </Button>
      </PermissionGate>
    </div>
  );
}

const SECTIONS = [
  {
    title: "01. Disabled",
    code: `const can = permissionsFrom(session.permissions);\n\n<PermissionGate can={can} permission="devices:delete" mode="disabled"\n  reason="Only a project admin or owner can remove devices.">\n  <Button variant="destructive">Remove device</Button>\n</PermissionGate>`,
    footer: "給同類的人可能拿得到的動作用，按鈕仍然停得到也念得出原因，滑過、聚焦或按下時跳出原因，動作本身不會執行。",
    demo: (container: HTMLDivElement | null) => <Disabled container={container} />,
  },
  {
    title: "02. Hidden",
    code: `<PermissionGate can={can} permission="keys:rotate" fallback={<p>…</p>}>\n  <Button>Rotate key</Button>\n</PermissionGate>`,
    footer: "這個人在這裡永遠不會有的東西直接不顯示，預設什麼都不留，需要時用 fallback 放一句話。",
    demo: () => (
      <div className="flex flex-col gap-2">
        <PermissionGate can={can} permission="devices:create">
          <Button variant="secondary" className="self-start">
            Export devices
          </Button>
        </PermissionGate>
        <PermissionGate
          can={can}
          permission="keys:rotate"
          fallback={<p className="font-sans text-[14px] text-(--text-secondary)">Key rotation is managed by your owner.</p>}
        >
          <Button className="self-start">Rotate key</Button>
        </PermissionGate>
      </div>
    ),
  },
  {
    title: "03. Read only",
    code: `<PermissionGate can={can} permission="settings:write" mode="read-only" reason="…">\n  {({ readOnly }) => readOnly ? <DescriptionList>…</DescriptionList> : <SiteForm />}\n</PermissionGate>`,
    footer: "能看不能改的設定，傳函式進來就由呼叫端自己把值畫成文字，比停用的輸入框好讀。",
    demo: () => (
      <div className="w-full max-w-[360px]">
        <PermissionGate
          can={can}
          permission="settings:write"
          mode="read-only"
          reason="Only admins can change site settings."
        >
          {({ readOnly }) =>
            readOnly ? (
              <DescriptionList variant="horizontal">
                {SITE.map((f) => (
                  <DescriptionItem key={f.term} variant="horizontal">
                    <DescriptionTerm>{f.term}</DescriptionTerm>
                    <DescriptionDetails>{f.value}</DescriptionDetails>
                  </DescriptionItem>
                ))}
              </DescriptionList>
            ) : (
              <SiteForm />
            )
          }
        </PermissionGate>
      </div>
    ),
  },
  {
    title: "04. Read only form",
    code: `<PermissionGate can={can} permission="settings:write" mode="read-only" reason="…">\n  <SiteForm />\n</PermissionGate>`,
    footer: "直接包一整張表單時會放進停用的 fieldset，裡面每個欄位和按鈕都不能動。",
    demo: () => (
      <PermissionGate can={can} permission="settings:write" mode="read-only" reason="Only admins can change site settings.">
        <SiteForm />
      </PermissionGate>
    ),
  },
  {
    title: "05. Forbidden",
    code: `<PermissionGate can={can} permission="audit:read" mode="forbidden"\n  reason="Ask a project owner for audit access.">\n  <AuditLog />\n</PermissionGate>`,
    footer: "頁面裡一整塊不能看的區域，換成一段說明誰能開權限的空狀態；整頁都不能進就不是這個元件的事。",
    demo: () => (
      <PermissionGate can={can} permission="audit:read" mode="forbidden" reason="Ask a project owner for audit access.">
        <p>Audit log</p>
      </PermissionGate>
    ),
  },
  {
    title: "06. Zh tw",
    code: `<PermissionGate labels={{ forbidden: "你沒有權限查看", readOnly: "唯讀。" }} … />`,
    footer: "所有固定文字都從 labels 換掉，原因由呼叫端用自己的語言寫。",
    demo: (container: HTMLDivElement | null) => <Disabled container={container} zh />,
  },
];

export default function PermissionGatePage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">
            Permission Gate
          </h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Permission Gate 依權限字串決定一個動作或區塊要隱藏、停用並說明原因、改成唯讀，或換成沒有權限的說明。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        {SECTIONS.map((s) => (
          <Reveal key={s.title}>
            <ShowcaseSection title={s.title} code={s.code} codeFooter={s.footer}>
              <PreviewPanel>
                <PortalHost>{(container) => s.demo(container)}</PortalHost>
              </PreviewPanel>
              <PreviewPanel dark>
                <PortalHost>{(container) => s.demo(container)}</PortalHost>
              </PreviewPanel>
            </ShowcaseSection>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <PropsTable of={["PermissionGate"]} />
      </Reveal>
    </div>
  );
}
