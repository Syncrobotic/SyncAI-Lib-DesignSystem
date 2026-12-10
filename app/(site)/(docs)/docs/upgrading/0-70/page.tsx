import type { Metadata } from "next"
import { CodeBlock } from "@/site/code-block"
import { pageMeta } from "@/site/config"
import { Pager } from "@/site/doc"
import { H2, Inline, PageTitle } from "@/site/prose"

const description =
  "Upgrading to SYNCROBOTIC 0.70: annotated-image's AnnotationTool gains point; an exhaustive toolbar adds it."

export const metadata: Metadata = pageMeta({ title: "0.70 migration", description, path: "/docs/upgrading/0-70" })

const change = `// 0.70: AnnotationTool is "select" | "box" | "polygon" | "quad" | "point".
const toolIcon: Record<AnnotationTool, LucideIcon> = {
  select: MousePointer2,
  box: Square,
  polygon: Pentagon,
  quad: RectangleHorizontal,
  point: Dot, // new
}`

const find = `# Run from your project's root: maps and switches over every tool.
grep -rnE "Record<AnnotationTool|switch \\(tool\\)" src`

export default function Migration070Page() {
  return (
    <article>
      <PageTitle
        title="0.70 migration"
        lead="0.70 adds a point tool to annotated-image, so code that lists every tool lists one more."
      />

      <H2 id="who">Who has to change something</H2>
      <p className="max-w-3xl text-base">
        <Inline
          text={`Only code that covers every \`AnnotationTool\`: a \`Record<AnnotationTool, …>\` (labels, icons, shortcuts) or an exhaustive \`switch (tool)\` stops compiling until it has \`point\`. Add the tool, with its own button and a key such as P, or give the switch a \`default\`. A toolbar that lists only the tools it offers changes nothing.`}
        />
      </p>
      <div className="pt-4">
        <CodeBlock code={change} lang="tsx" title="annotated-image tools" />
      </div>
      <div className="pt-4">
        <CodeBlock code={find} lang="bash" title="Find what to change" />
      </div>

      <Pager
        prev={{ href: "/docs/upgrading/0-73", title: "0.73 migration" }}
        next={{ href: "/docs/upgrading/0-69", title: "0.69 migration" }}
        trail={[
          { name: "Docs", path: "/docs" },
          { name: "Versions and upgrades", path: "/docs/upgrading" },
          { name: "0.70 migration", path: "/docs/upgrading/0-70" },
        ]}
      />
    </article>
  )
}
