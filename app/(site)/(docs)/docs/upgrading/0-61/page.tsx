import type { Metadata } from "next"
import registry from "../../../../../../registry.json"
import { demoBlocks } from "@/site/block-demos"
import { blockHref } from "@/site/block-types"
import { readSource } from "@/site/catalog"
import { CodeBlock } from "@/site/code-block"
import { pageMeta } from "@/site/config"
import { TokenTable, Pager } from "@/site/doc"
import { H2, Inline, PageTitle, textLink } from "@/site/prose"

const description =
  "Upgrading to SYNCROBOTIC 0.61: a screen's demo installs apart, as <block>-demo, so installing the block no longer brings the app shell."

export const metadata: Metadata = pageMeta({ title: "0.61 migration", description, path: "/docs/upgrading/0-61" })

const fileOf = (name: string) => registry.items.find((i) => i.name === name)?.files[0]?.path ?? ""
/** What each demo item exports: what moved out of its block, read from the source. */
const exportsOf = (name: string) =>
  [...readSource(fileOf(name)).matchAll(/^export (?:function|const) (\w+)/gm)].map((m) => m[1])

const rows = demoBlocks.map((b) => [
  b,
  `${b}-demo`,
  exportsOf(`${b}-demo`)
    .map((e) => `\`${e}\``)
    .join(", "),
])

const steps = `# 1. Your screens built on a block's Content: nothing to do. To take 0.61, overwrite as usual.
npx shadcn add @syncrobotic/project-members --overwrite

# 2. A screen that renders a block's demo: install the demo item, then change the import path.
npx shadcn add @syncrobotic/project-members-demo
#    import { ProjectMembers } from "@/components/project-members"
# -> import { ProjectMembers } from "@/components/project-members-demo"`

const find = `# Run from your project's root: imports from a block that has a demo item. A demo export among them moves to <block>-demo.
grep -rnE 'from "@/components/(${demoBlocks.join("|")})"' src`

export default function Migration061Page() {
  return (
    <article>
      <PageTitle
        title="0.61 migration"
        lead="0.61 moves each screen's demo (the block on sample data, in the app shell) into an item of its own, `<block>-demo`. Installing a block now brings its content and nothing of the shell: no app-shell, its parts or cmdk."
      />

      <H2 id="who">Who has to change something</H2>
      <p className="max-w-3xl text-base">
        <Inline text="A screen that renders `XxxContent` from your data changes nothing: the content, its props, labels, types and helpers stay where they were. A screen that renders the demo export (`ProjectMembers`, `AgentChat`) changes one import path and installs the demo item. A product that installed a block before 0.61 keeps app-shell and its parts until it removes them." />
      </p>
      <div className="pt-4">
        <CodeBlock code={steps} lang="bash" title="Upgrade" />
      </div>
      <div className="pt-4">
        <CodeBlock code={find} lang="bash" title="Find what to move" />
      </div>

      <H2 id="moved">What moved</H2>
      <p className="max-w-3xl text-base">
        <Inline text="Each demo item depends on its block and on app-shell, and holds the sample data and the shell's navigation that only the demo used. The nav lists (`projectNav`, `deviceNav`, `dataNav`) moved with it; the exported sample records (`sampleIncidents`, `sampleDevice`) stayed with the block. Four blocks had no content export before; they gain one: `AgentRunsContent`, `AgentTraceContent`, `AgentApprovalContent` and `RecordFormContent`." />
      </p>
      <TokenTable
        head={["Block", "Demo item", "Exports that moved"]}
        rows={rows.map(([b, d, e]) => [
          <a key={b} href={blockHref(b)} className={textLink}>
            {b}
          </a>,
          <Inline key={d} text={`\`${d}\``} />,
          <Inline key={`${d}-e`} text={e} />,
        ])}
      />

      <Pager
        prev={{ href: "/docs/upgrading/0-62", title: "0.62 migration" }}
        next={{ href: "/docs/upgrading/0-55", title: "0.55 migration" }}
        trail={[
          { name: "Docs", path: "/docs" },
          { name: "Versions and upgrades", path: "/docs/upgrading" },
          { name: "0.61 migration", path: "/docs/upgrading/0-61" },
        ]}
      />
    </article>
  )
}
