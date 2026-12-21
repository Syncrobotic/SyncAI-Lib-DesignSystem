"use client";

import { Badge } from "@/registry/syncai/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/registry/syncai/ui/breadcrumb";
import { Button } from "@/registry/syncai/ui/button";
import { InlineStatus } from "@/registry/syncai/ui/inline-status";
import { MetaPill, PageHeader } from "@/registry/syncai/ui/page-header";
import { PreviewPanel, ShowcaseSection } from "@/components/components/showcase-section";
import { PropsTable } from "@/components/components/props-table";
import { Reveal } from "@/components/motion/reveal";

/* 2650:2 — Page Header（2650:315）：size Default／Shell。 */

function Crumbs() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Fleet</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Robots</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>7F3A</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

function Robot({ shell }: { shell?: boolean }) {
  const size = shell ? "sm" : "default";
  return (
    <PageHeader
      className="w-full"
      as={shell ? "h2" : "h1"}
      size={shell ? "shell" : "default"}
      breadcrumb={<Crumbs />}
      title="Robot 7F3A"
      status={<InlineStatus status="active">Active</InlineStatus>}
      badges={
        <Badge tone="soft" size="sm" shape="rounded">
          Production
        </Badge>
      }
      description="Autonomous mobile robot assigned to Zone B."
      meta={
        <>
          <MetaPill>1,284 missions</MetaPill>
          <MetaPill href="#">Owner · Ops team</MetaPill>
          <MetaPill>Updated 2 min ago</MetaPill>
        </>
      }
      actions={
        <>
          <Button variant="secondary" size={size}>
            Edit
          </Button>
          <Button size={size}>Assign mission</Button>
        </>
      }
    />
  );
}

export default function PageHeaderPage() {
  return (
    <div className="flex flex-col gap-16 pt-8">
      <Reveal>
        <header className="flex flex-col gap-5">
          <h1 className="font-brand text-[64px]/[1.1] font-black tracking-[2px] text-(--fc-page-title)">Page Header</h1>
          <p className="text-base leading-[1.6] text-(--fc-body)">
            Page Header
            是頁面最上方的標題區，由上而下放麵包屑、標題列、一行說明與幾顆事實膠囊，標題旁最多一個狀態和幾個固定屬性的徽章，右側放這一頁的操作，唯一的
            Primary 放在最右邊。
          </p>
        </header>
      </Reveal>

      <div className="flex flex-col gap-32">
        <Reveal>
          <ShowcaseSection
            title="01. Default"
            code={`<PageHeader
  breadcrumb={<Breadcrumb>…</Breadcrumb>}
  title="Robot 7F3A"
  status={<InlineStatus status="active">Active</InlineStatus>}
  badges={<Badge tone="soft" size="sm" shape="rounded">Production</Badge>}
  description="Autonomous mobile robot assigned to Zone B."
  meta={<>
    <MetaPill>1,284 missions</MetaPill>
    <MetaPill href="/teams/ops">Owner · Ops team</MetaPill>
    <MetaPill>Updated 2 min ago</MetaPill>
  </>}
  actions={<>
    <Button variant="secondary">Edit</Button>
    <Button>Assign mission</Button>
  </>}
/>`}
            codeFooter="標題預設是 h1，一頁只有一個；放在另一個標題底下時把 as 改成 h2。MetaPill 給了 href 就是加底線的連結。"
          >
            <PreviewPanel>
              <Robot />
            </PreviewPanel>
            <PreviewPanel dark>
              <Robot />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>

        <Reveal>
          <ShowcaseSection
            title="02. Shell"
            code={`<PageHeader size="shell" title="Robot 7F3A" …
  actions={<>
    <Button variant="secondary" size="sm">Edit</Button>
    <Button size="sm">Assign mission</Button>
  </>}
/>`}
            codeFooter="放在 app shell 的 Top Bar 底下時用 shell：標題 16、行距更緊，按鈕改成 Small。"
          >
            <PreviewPanel>
              <Robot shell />
            </PreviewPanel>
            <PreviewPanel dark>
              <Robot shell />
            </PreviewPanel>
          </ShowcaseSection>
        </Reveal>
      </div>

      <Reveal>
        <PropsTable of={["PageHeader", "MetaPill"]} />
      </Reveal>
    </div>
  );
}
