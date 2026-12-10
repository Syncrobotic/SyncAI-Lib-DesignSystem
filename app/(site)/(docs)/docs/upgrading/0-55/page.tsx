import type { Metadata } from "next"
import { CodeBlock } from "@/site/code-block"
import { pageMeta } from "@/site/config"
import { Pager } from "@/site/doc"
import { H2, Inline, PageTitle } from "@/site/prose"

const description =
  "Upgrading to SYNCROBOTIC 0.55: settings blocks take ISO timestamps from the API, and NoAccessPage names a permission."

export const metadata: Metadata = pageMeta({ title: "0.55 migration", description, path: "/docs/upgrading/0-55" })

const change = `// settings-api-keys: created / lastUsed (text) → createdAt / lastUsedAt (ISO), plus expiresAt and scopes
{ id, name, createdAt: "2026-11-02T09:14:00Z", lastUsedAt: null, expiresAt: null, scopes: ["robots:read"] }

// settings-sessions: lastActive → lastActiveAt; TrustedBrowser since / until are ISO
// settings-webhooks: WebhookDelivery.time is gone (formatted from at); failingSince is ISO

// status-pages
<NoAccessPage role="Viewer" />                    // before
<NoAccessPage permission="audit-logs:read" />     // 0.55
// NoAccessPageLabels.body is (permission, admin) => string
<ErrorPage reference={requestId} />               // no default reference any more`

const find = `# Run from your project's root: the old field and prop names.
grep -rnE "lastUsed\\b|lastActive\\b|\\bcreated:|\\.time\\b|NoAccessPage[^>]*role=" src`

export default function Migration055Page() {
  return (
    <article>
      <PageTitle
        title="0.55 migration"
        lead="0.55 lets four blocks take the API's own data: ISO timestamps instead of preformatted text, and a permission instead of a role."
      />

      <H2 id="who">Who has to change something</H2>
      <p className="max-w-3xl text-base">
        <Inline
          text={`Products that render settings-api-keys, settings-sessions, settings-webhooks or status-pages from their own data. Pass the API's ISO timestamps as they come: the blocks format them in the reader's locale. NoAccessPage names the permission that is missing, never a role, and ErrorPage shows Copy reference only when you pass a \`reference\`.`}
        />
      </p>
      <div className="pt-4">
        <CodeBlock code={change} lang="tsx" title="settings and status pages" />
      </div>
      <div className="pt-4">
        <CodeBlock code={find} lang="bash" title="Find what to change" />
      </div>

      <Pager
        prev={{ href: "/docs/upgrading/0-61", title: "0.61 migration" }}
        next={{ href: "/docs/upgrading/0-42", title: "0.42 migration" }}
        trail={[
          { name: "Docs", path: "/docs" },
          { name: "Versions and upgrades", path: "/docs/upgrading" },
          { name: "0.55 migration", path: "/docs/upgrading/0-55" },
        ]}
      />
    </article>
  )
}
