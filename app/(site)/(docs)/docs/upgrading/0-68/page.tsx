import type { Metadata } from "next"
import { CodeBlock } from "@/site/code-block"
import { pageMeta } from "@/site/config"
import { Pager } from "@/site/doc"
import { H2, Inline, PageTitle } from "@/site/prose"

const description = "Upgrading to SYNCROBOTIC 0.68: annotated-image shapes gain a four-point quad."

export const metadata: Metadata = pageMeta({ title: "0.68 migration", description, path: "/docs/upgrading/0-68" })

const change = `// 0.68: a shape may be a quad, four corners in order (a licence plate seen at an angle)
function outline(shape: AnnotationShape) {
  switch (shape.type) {
    case "box": /* … */
    case "point": /* … */
    case "polygon": /* … */
    case "keypoints": /* … */
    case "quad":
      return shape.points // a closed outline through the four corners
  }
}`

const find = `# Run from your project's root: code that switches over every annotation shape.
grep -rnE 'shape\\.type|case "polygon"' src`

export default function Migration068Page() {
  return (
    <article>
      <PageTitle
        title="0.68 migration"
        lead="0.68 lets people edit annotated-image's marks by hand. One change can break a build: a shape may now be a four-point quad."
      />

      <H2 id="who">Who has to change something</H2>
      <p className="max-w-3xl text-base">
        <Inline
          text={`Code of your own that reads \`AnnotationShape\` with an exhaustive \`switch (shape.type)\` stops compiling: add a \`case "quad"\` that draws or exports the four points as a closed outline, or a \`default\`. Drawing with \`annotated-image\` needs nothing: it draws quads itself. Editing is off unless you pass \`onAnnotationsChange\`.`}
        />
      </p>
      <div className="pt-4">
        <CodeBlock code={change} lang="tsx" title="AnnotationShape" />
      </div>
      <div className="pt-4">
        <CodeBlock code={find} lang="bash" title="Find what to change" />
      </div>

      <Pager
        prev={{ href: "/docs/upgrading", title: "Versions and upgrades" }}
        next={{ href: "/docs/upgrading/0-63", title: "0.63 migration" }}
        trail={[
          { name: "Docs", path: "/docs" },
          { name: "Versions and upgrades", path: "/docs/upgrading" },
          { name: "0.68 migration", path: "/docs/upgrading/0-68" },
        ]}
      />
    </article>
  )
}
