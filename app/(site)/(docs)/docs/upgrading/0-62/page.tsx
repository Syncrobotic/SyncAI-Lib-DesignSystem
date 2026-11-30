import type { Metadata } from "next"
import { CodeBlock } from "@/site/code-block"
import { pageMeta } from "@/site/config"
import { Pager } from "@/site/doc"
import { H2, Inline, PageTitle } from "@/site/prose"

const description = "Upgrading to SYNCROBOTIC 0.62: auth-invite takes the invitation's expiry as an ISO time."

export const metadata: Metadata = pageMeta({ title: "0.62 migration", description, path: "/docs/upgrading/0-62" })

const change = `// Before 0.62: a date already written out
<AuthInvite invitation={{ ..., expires: "24 November" }} />

// 0.62: the server's time; the block writes it in the reader's locale and time zone
<AuthInviteContent invitation={{ ..., expiresAt: "2026-11-24T12:00:00Z" }} />`

const find = `# Run from your project's root: invitations that still pass a written-out expiry.
grep -rnE 'expires:' src | grep -i invit`

export default function Migration062Page() {
  return (
    <article>
      <PageTitle
        title="0.62 migration"
        lead="0.62 makes the sign-in, passkey, invitation, two-step, notification and billing blocks controlled. One change breaks: an invitation's expiry is a time, not a sentence."
      />

      <H2 id="who">Who has to change something</H2>
      <p className="max-w-3xl text-base">
        <Inline text="A screen that passes an `Invitation` to `auth-invite` renames `expires` to `expiresAt` and passes the server's ISO time; `from.initials` is now optional. Nothing else breaks: the other five blocks keep their exports and props, and their new `…Content` components are additions." />
      </p>
      <div className="pt-4">
        <CodeBlock code={change} lang="tsx" title="auth-invite" />
      </div>
      <div className="pt-4">
        <CodeBlock code={find} lang="bash" title="Find what to change" />
      </div>

      <Pager
        prev={{ href: "/docs/upgrading", title: "Versions and upgrades" }}
        next={{ href: "/docs/upgrading/0-61", title: "0.61 migration" }}
        trail={[
          { name: "Docs", path: "/docs" },
          { name: "Versions and upgrades", path: "/docs/upgrading" },
          { name: "0.62 migration", path: "/docs/upgrading/0-62" },
        ]}
      />
    </article>
  )
}
