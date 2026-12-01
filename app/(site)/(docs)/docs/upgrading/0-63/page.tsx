import type { Metadata } from "next"
import { blockHref } from "@/site/block-types"
import { CodeBlock } from "@/site/code-block"
import { pageMeta } from "@/site/config"
import { Pager, TokenTable } from "@/site/doc"
import { H2, Inline, PageTitle, textLink } from "@/site/prose"

const description =
  "Upgrading to SYNCROBOTIC 0.63: the AI agent blocks and the two phone shells render from your data, with no sample defaults."

export const metadata: Metadata = pageMeta({ title: "0.63 migration", description, path: "/docs/upgrading/0-63" })

// Old to new, per block. Every export keeps its name; the demos (`AgentRuns`, `AgentChat`…) still run on sample data.
const changes: [string, string, string][] = [
  [
    "agent-runs",
    "`AgentRunsContent` showed its own sample runs.",
    "Pass `page`, `query`, `onQueryChange`, and `counts`; `onReview` is a promise. `Run.started` may be `startedAt` (ISO).",
  ],
  [
    "agent-trace",
    "`AgentTraceContent` showed one sample run.",
    "Pass `run` (`AgentTraceRun`); `onStop` and `onRunAgain` are promises.",
  ],
  [
    "agent-approval",
    "`AgentApprovalContent` showed one sample proposal and decided it itself.",
    "Pass `proposal` (`AgentProposal`, ISO `expiresAt`); `onApprove` and `onReject(reason)` are promises; pass the decided proposal back.",
  ],
  [
    "agent-chat",
    "`defaultTurns`, `respond` and a sample `userName` ran a scripted conversation.",
    "Pass `turns`; `onSend`, `onStop` and `onRegenerate` are yours: update the answer's `text` and `phase` as your stream arrives.",
  ],
  [
    "agent-run-gate",
    "`script` played the run after a decision; `expiresAt` was a written clock time.",
    "Pass the `run` from your events with each gate's `decision`; `onDecide` is a promise. `expiresAt` is ISO (a written time with `expiresInMin` still works).",
  ],
  [
    "agent-run-outcome",
    "`run.robots` and a per-robot `retry`; `ended` and `time` written out.",
    "Pass `page`, `query`, `onQueryChange` and `counts`; `onRetryFailed()` retries them all. `endedAt`, `approvedBy` and each robot's `at` are ISO.",
  ],
  [
    "agent-tool-permissions",
    "`defaultPolicies`, a password field before loosening, `calls` as an array.",
    "Pass `agents`, saved `policies`, `onSave` (a promise through your step-up), and the audit as `calls: { items, total }` with `callsQuery` and `agentFilter`.",
  ],
  [
    "app-shell-mobile-tabs",
    "Sample tabs, a sample robot list and an always-on Search.",
    "Pass `product`, `tabs` and `children`; `active` with `onTabChange`; Search shows with `onSearch`; `user` is optional.",
  ],
  [
    "app-shell-control",
    "Sample robots, notifications and page; the stop and release simulated inside.",
    "Pass `robots`, `tabs`, `onStop` and `children`; `stop`, `onRelease`, `notifications` and `unread` come from your robot and server; each tab carries its `badge`.",
  ],
]

const chat = `// Before 0.63: the block ran a script
<AgentChatContent defaultTurns={turns} respond={sampleAgentChatRespond} />

// 0.63: your turns, your stream
<AgentChatContent
  turns={turns}
  onSend={async (text) => {
    const id = addTurns(text) // the question, and an answer with phase "streaming"
    for await (const chunk of stream(text)) appendText(id, chunk)
    setPhase(id, "done")
  }}
  onStop={() => abort()}
/>`

const shell = `// Before 0.63
<AppShellControl />

// 0.63: what the robot reports; the stop is never behind a permission
<AppShellControl
  robots={robots}
  tabs={tabs}
  stop={stopState}
  onStop={() => sendStop(robot.id)}
  onRelease={() => sendRelease(robot.id)}
>
  <Today />
</AppShellControl>`

const find = `# Run from your project's root: screens built on these blocks' content or shells.
grep -rnE '<(AgentRunsContent|AgentTraceContent|AgentApprovalContent|AgentChatContent|AgentRunGateContent|AgentRunOutcomeContent|AgentToolPermissionsContent|AppShellMobileTabs|AppShellControl)\\b' src`

export default function Migration063Page() {
  return (
    <article>
      <PageTitle
        title="0.63 migration"
        lead="0.63 makes the seven AI agent blocks and the two phone shells controlled: each renders from your data and your callbacks, with no sample defaults inside. All nine are beta, so they change in a minor release."
      />

      <H2 id="who">Who has to change something</H2>
      <p className="max-w-3xl text-base">
        <Inline text="A screen that renders one of these `…Content` components, `AppShellMobileTabs` or `AppShellControl` passes its own data: they no longer fall back to sample records. A screen that renders a demo (`AgentRuns`, `AgentChat`, `AgentRunGate`… from `<block>-demo`) changes nothing. Export names stay; sample data stays exported for prototypes (`sampleAgentRuns`, `sampleAgentTraceRun`, `sampleAgentProposal`, `sampleTabs`)." />
      </p>
      <div className="pt-4">
        <CodeBlock code={find} lang="bash" title="Find what to change" />
      </div>

      <H2 id="changes">What changed</H2>
      <TokenTable
        head={["Block", "Before", "0.63"]}
        rows={changes.map(([b, before, after]) => [
          <a key={b} href={blockHref(b)} className={textLink}>
            {b}
          </a>,
          <Inline key={`${b}-b`} text={before} />,
          <Inline key={`${b}-a`} text={after} />,
        ])}
      />
      <div className="pt-4">
        <CodeBlock code={chat} lang="tsx" title="agent-chat" />
      </div>
      <div className="pt-4">
        <CodeBlock code={shell} lang="tsx" title="app-shell-control" />
      </div>

      <H2 id="permissions">Permissions</H2>
      <p className="max-w-3xl text-base">
        <Inline text="Pass `can` to show what the viewer may not do as disabled with the reason: approvals check `agents:approve`, runs and retries `agents:run`, tool policies `agents:manage`, the chat box `agents:chat`, a release `robots:release`. Rename any of them with `permissions`. The emergency stop takes none." />
      </p>

      <Pager
        prev={{ href: "/docs/upgrading", title: "Versions and upgrades" }}
        next={{ href: "/docs/upgrading/0-62", title: "0.62 migration" }}
        trail={[
          { name: "Docs", path: "/docs" },
          { name: "Versions and upgrades", path: "/docs/upgrading" },
          { name: "0.63 migration", path: "/docs/upgrading/0-63" },
        ]}
      />
    </article>
  )
}
