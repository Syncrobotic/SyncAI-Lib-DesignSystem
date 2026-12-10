import type { Metadata } from "next"
import { CodeBlock } from "@/site/code-block"
import { pageMeta } from "@/site/config"
import { Pager } from "@/site/doc"
import { H2, Inline, PageTitle } from "@/site/prose"

const description =
  'Upgrading to SYNCROBOTIC 0.73: CountBadge defaults to the neutral tone; counts of problems pass tone="danger".'

export const metadata: Metadata = pageMeta({ title: "0.73 migration", description, path: "/docs/upgrading/0-73" })

const change = `// Before 0.73 a CountBadge with no tone was red.
<CountBadge count={alarms} />

// 0.73: neutral by default. Counts of problems say so.
<CountBadge count={alarms} tone="danger" />
<CountBadge count={unread} />`

const find = `# Run from your project's root: CountBadges with no tone, to sort into problems and plain counts.
grep -rn "<CountBadge" src | grep -v "tone="`

export default function Migration073Page() {
  return (
    <article>
      <PageTitle
        title="0.73 migration"
        lead="0.73 makes a count neutral unless it counts a problem: CountBadge no longer defaults to red."
      />

      <H2 id="who">Who has to change something</H2>
      <p className="max-w-3xl text-base">
        <Inline
          text={`Every CountBadge without a \`tone\`. A count of alarms, failures or anything that needs someone keeps its colour only with \`tone=\"danger\"\`; a count of messages, items or filters needs nothing, it turns neutral by itself.`}
        />
      </p>
      <div className="pt-4">
        <CodeBlock code={change} lang="tsx" title="badge tone" />
      </div>
      <div className="pt-4">
        <CodeBlock code={find} lang="bash" title="Find what to change" />
      </div>

      <Pager
        prev={{ href: "/docs/upgrading", title: "Versions and upgrades" }}
        next={{ href: "/docs/upgrading/0-70", title: "0.70 migration" }}
        trail={[
          { name: "Docs", path: "/docs" },
          { name: "Versions and upgrades", path: "/docs/upgrading" },
          { name: "0.73 migration", path: "/docs/upgrading/0-73" },
        ]}
      />
    </article>
  )
}
