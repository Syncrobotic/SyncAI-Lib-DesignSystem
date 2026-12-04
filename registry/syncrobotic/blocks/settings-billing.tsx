// @syncrobotic/settings-billing v0.73.0 · update: npx shadcn add @syncrobotic/settings-billing --overwrite
"use client"

import * as React from "react"
import { CreditCard, Download, ExternalLink, FileText, TriangleAlert } from "lucide-react"
import { errorCodeOf, isStepUpCancelled } from "@/registry/syncrobotic/hooks/use-step-up"
import { formatNumber } from "@/registry/syncrobotic/lib/format-number"
import type { ListPage, ListQuery } from "@/registry/syncrobotic/lib/list-query"
import { Bone } from "@/registry/syncrobotic/shell/skeleton"
import { InlineStatus } from "@/registry/syncrobotic/shell/status-eyebrow"
import type { Status } from "@/registry/syncrobotic/shell/status-glyph"
import { Alert, AlertDescription, AlertTitle } from "@/registry/syncrobotic/ui/alert"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/registry/syncrobotic/ui/alert-dialog"
import { Button } from "@/registry/syncrobotic/ui/button"
import { Card } from "@/registry/syncrobotic/ui/card"
import {
  DataState,
  type DataStateError,
  type DataStateKind,
  type DataStateLabels,
} from "@/registry/syncrobotic/ui/data-state"
import { EmptyState } from "@/registry/syncrobotic/ui/empty-state"
import { Meter } from "@/registry/syncrobotic/ui/meter"
import { Pagination } from "@/registry/syncrobotic/ui/pagination"
import { PermissionGate } from "@/registry/syncrobotic/ui/permission-gate"
import { ResponsiveTable } from "@/registry/syncrobotic/ui/responsive-table"
import { Reveal } from "@/registry/syncrobotic/ui/reveal"
import { SectionHeader } from "@/registry/syncrobotic/ui/section-header"

export type InvoiceStatus = "paid" | "due" | "overdue"

export type Invoice = {
  id: string
  /** The number printed on the invoice, e.g. "INV-2026-0147". */
  number: string
  /** Issue date, ISO 8601 (YYYY-MM-DD). */
  date: string
  /** Payment due date, ISO 8601; shown for due and overdue invoices. */
  dueDate?: string
  /** In the currency's major unit (dollars, not cents). */
  amount: number
  status: InvoiceStatus
  pdfHref: string
}

/** Something the plan includes a fixed number of: robots, seats. Past `included`, each one is billed extra. */
export type Allowance = {
  label: string
  used: number
  included: number
  unit: string
  /** What one more costs. */ overage?: number
}

/** Something metered over the billing period: robot-hours, storage. `included` gives it a Meter. */
export type Usage = { label: string; used: number; included?: number; unit: string }

export type BillingPlan = {
  name: string
  price: number
  interval: "month" | "year"
  /** ISO 8601 date. */
  renewsOn: string
  /** Set once the plan is cancelled: the ISO date it ends. Keep plan undoes it. */
  endsOn?: string
}

/** The plan and what it covers, without invoices or payment details. */
export type BillingSummary = {
  plan: BillingPlan
  allowances: Allowance[]
  period: { start: string; end: string }
  usage: Usage[]
}

/** The demo's account: the summary, the card on file and every invoice. */
export type BillingAccount = BillingSummary & {
  /** Brand and last four digits only: the card itself stays with your payment provider. */
  payment?: { brand: string; last4: string; expires: string }
  invoices: Invoice[]
}

export type SettingsBillingLabels = {
  title: string
  description: string
  currentPlan: string
  /** "US$1,490.00 a month". */
  price: (money: string, interval: BillingPlan["interval"]) => string
  renews: (date: string) => string
  ends: (date: string) => string
  changePlan: string
  manageBilling: string
  cancelPlan: string
  keepPlan: (plan: string) => string
  cancelTitle: (plan: string) => string
  cancelBody: (endsOn: string) => string
  /** The dialog's button that closes it without cancelling. */
  cancelKeep: string
  cancelled: (date: string) => string
  kept: (plan: string) => string
  included: string
  of: (included: number) => string
  ofUnit: (included: number, unit: string) => string
  overage: (included: number, money: string, interval: BillingPlan["interval"]) => string
  usage: string
  invoices: string
  invoiceColumns: { date: string; number: string; amount: string; status: string }
  status: Record<InvoiceStatus, string>
  due: (date: string) => string
  overdueSince: (date: string) => string
  download: (number: string) => string
  pdf: string
  noInvoices: string
  noInvoicesBody: (date: string) => string
  overdueOne: (number: string) => string
  overdueMany: (count: number) => string
  overdueBody: string
  denied: string
  /** When a code has no line in `errors`. */
  failed: string
  /** Copy per error `code`; the message is never shown. */
  errors: Record<string, string>
  data?: Partial<DataStateLabels>
  pagination?: React.ComponentProps<typeof Pagination>["labels"]
}

export const defaultSettingsBillingLabels: SettingsBillingLabels = {
  title: "Plan and billing",
  description: "What your organisation pays for, what it has used this period, and its invoices.",
  currentPlan: "Current plan",
  price: (money, interval) => `${money} a ${interval}`,
  renews: (date) => `Renews on ${date}`,
  ends: (date) => `Cancelled. Ends on ${date}`,
  changePlan: "Change plan",
  manageBilling: "Manage billing",
  cancelPlan: "Cancel plan",
  keepPlan: (plan) => `Keep ${plan}`,
  cancelTitle: (plan) => `Cancel ${plan}?`,
  cancelBody: (endsOn) =>
    `Your plan stays active until ${endsOn}. After that, what it includes stops, and so does access for your team.`,
  cancelKeep: "Keep plan",
  cancelled: (date) => `Plan cancelled. It ends on ${date}.`,
  kept: (plan) => `${plan} kept. It renews as before.`,
  included: "Included in your plan",
  of: (included) => `of ${included}`,
  ofUnit: (included, unit) => `of ${included} ${unit}`,
  overage: (included, money, interval) => `Each one past ${included} adds ${money} a ${interval}.`,
  usage: "Usage this period",
  invoices: "Invoices",
  invoiceColumns: { date: "Date", number: "Invoice", amount: "Amount", status: "Status" },
  status: { paid: "Paid", due: "Due", overdue: "Overdue" },
  due: (date) => `Due ${date}`,
  overdueSince: (date) => `Overdue since ${date}`,
  download: (number) => `Download invoice ${number}, `,
  pdf: "PDF",
  noInvoices: "No invoices yet",
  noInvoicesBody: (date) => `Your first invoice is issued on ${date}, at the end of this period.`,
  overdueOne: (number) => `Invoice ${number} is overdue`,
  overdueMany: (count) => `${count} invoices are overdue`,
  overdueBody: "Settle it to keep your plan running; the PDF has the payment details.",
  denied: "You need the billing:write permission. An organisation admin can grant it.",
  failed: "That did not work. Nothing was changed; try again.",
  errors: {},
  data: {
    loading: "Loading plan and invoices",
    error: "Billing did not load",
    errorBody: "Your plan is not affected. Try again, or come back in a few minutes.",
  },
}

/** Money in the account's currency, by Intl: "US$1,490.00", "NT$45,000.00". */
export const formatMoney = (amount: number, currency: string, locale = "en-GB") =>
  formatNumber(amount, { locale, style: "currency", currency })

// Dates are calendar days, not instants: formatted in UTC so "1 Dec" is 1 Dec for every reader, server and browser alike.
const formatDate = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(locale, { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" }).format(
    new Date(iso),
  )
// Two whole dates, not Intl's formatRange: its spacing differs between Node and browsers, which breaks hydration.
const formatRange = (start: string, end: string, locale: string) =>
  `${formatDate(start, locale)} – ${formatDate(end, locale)}`

/**
 * The word and the shape of an invoice's status, an InlineStatus. Paid and due are calm states: grey shapes, the date in
 * the words. Overdue needs someone, but nothing has stopped: the warning shape and word, never danger.
 */
export const invoiceStatus = {
  paid: { label: "Paid", status: "normal" },
  due: { label: "Due", status: "normal" },
  overdue: { label: "Overdue", status: "warning" },
} as const satisfies Record<Invoice["status"], { label: string; status: Status }>

/** The status as it reads in the table: "Paid", "Due 1 Dec 2026", "Overdue since 1 Dec 2026". */
export function invoiceStatusText(
  invoice: Invoice,
  locale = "en-GB",
  labels: Pick<SettingsBillingLabels, "status" | "due" | "overdueSince"> = defaultSettingsBillingLabels,
) {
  const due = invoice.dueDate && formatDate(invoice.dueDate, locale)
  if (invoice.status === "paid" || !due) return labels.status[invoice.status]
  return invoice.status === "due" ? labels.due(due) : labels.overdueSince(due)
}

/** A part of the billing page: inside a card its title is the card's (`surface`), between the cards it is the page's. */
function Subsection({
  title,
  aside,
  count,
  locale,
  variant = "surface",
  children,
}: {
  title: string
  aside?: React.ReactNode
  count?: number
  locale?: string
  variant?: "page" | "surface"
  children: React.ReactNode
}) {
  const id = React.useId()
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <SectionHeader
        id={id}
        as="h3"
        variant={variant}
        title={title}
        count={count}
        locale={locale}
        actions={aside && <span className="text-sm text-muted-foreground">{aside}</span>}
      />
      {children}
    </section>
  )
}

export type SettingsBillingContentProps = {
  /** The plan and usage; null until loaded. */
  account: BillingSummary | null
  /** The page of invoices shown, with the server's total. */
  invoices: ListPage<Invoice>
  invoicesQuery?: ListQuery
  onInvoicesQueryChange?: (query: ListQuery) => void
  /** Overdue invoices across every page, from your server: the count, and the number when there is one. */
  overdue?: { count: number; number?: string }
  /** ISO 4217 code every amount is in, e.g. "USD", "TWD". */
  currency: string
  /** Formats money and dates (Intl). */
  locale?: string
  state?: DataStateKind
  error?: DataStateError | null
  onRetry?: () => void
  /** Your permission check; plan actions need `permissions.manage` (default "billing:write"). */
  can?: (permission: string) => boolean
  permissions?: { manage?: string }
  /** Go to your plan picker. */
  onChangePlan?: () => void
  /** Open your billing provider's portal, where payment details are kept; this block never takes them. */
  onManageBilling?: () => void
  /** After the confirmation. Sensitive: wrap it in your step-up; a cancelled check changes nothing. */
  onCancelPlan?: () => Promise<void>
  onKeepPlan?: () => Promise<void>
  /** Your own payment method summary, shown as a card of its own; leave it out for none. */
  paymentMethod?: React.ReactNode
  linkAs?: React.ElementType
  labels?: Partial<SettingsBillingLabels>
}

/**
 * Plan, usage and invoices from your data: amounts and dates through Intl, invoices paged from `total`, overdue counted
 * by your server, plan actions gated by `can`. Payment details stay with your provider (`onManageBilling`).
 */
export function SettingsBillingContent({
  account,
  invoices,
  invoicesQuery,
  onInvoicesQueryChange,
  overdue,
  currency,
  locale = "en-GB",
  state = "ready",
  error,
  onRetry,
  can,
  permissions,
  onChangePlan,
  onManageBilling,
  onCancelPlan,
  onKeepPlan,
  paymentMethod,
  linkAs: Link = "a",
  labels,
}: SettingsBillingContentProps) {
  const l = { ...defaultSettingsBillingLabels, ...labels }
  const mayManage = can ? can(permissions?.manage ?? "billing:write") : true
  const [said, setSaid] = React.useState("")
  const [failure, setFailure] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState(false)
  const money = (n: number) => formatMoney(n, currency, locale)
  const shown = (state === "ready" || state === "stale") && account ? state : state === "ready" ? "loading" : state

  const run = async (fn: () => Promise<void>, done: string) => {
    setFailure(null)
    setBusy(true)
    try {
      await fn()
      setSaid(done)
    } catch (e) {
      if (!isStepUpCancelled(e)) setFailure(l.errors[errorCodeOf(e) ?? ""] ?? l.failed)
    } finally {
      setBusy(false)
    }
  }

  const header = (
    <SectionHeader
      id="billing-title"
      title={l.title}
      description={l.description}
      actions={
        onManageBilling &&
        shown !== "forbidden" && (
          <PermissionGate allowed={mayManage} mode="disabled" reason={l.denied}>
            <Button variant="secondary" onClick={onManageBilling}>
              {l.manageBilling}
              <ExternalLink aria-hidden="true" />
            </Button>
          </PermissionGate>
        )
      }
    />
  )

  const skeleton = (
    <div aria-hidden="true" className="flex flex-col gap-4">
      <Card>
        <Bone className="h-6 w-40" />
        <Bone className="h-4 w-56" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Bone className="h-(--h-md)" />
          <Bone className="h-(--h-md)" />
        </div>
      </Card>
      <Card>
        {[0, 1, 2].map((i) => (
          <Bone key={i} className="h-4" />
        ))}
      </Card>
    </div>
  )

  if (!account || (shown !== "ready" && shown !== "stale"))
    return (
      <section aria-labelledby="billing-title" className="flex flex-col gap-4">
        {header}
        <DataState
          state={shown}
          error={error}
          onRetry={onRetry}
          skeleton={skeleton}
          labels={l.data}
          size="panel"
          className={shown === "loading" ? undefined : "rounded-lg bg-card ring-1 ring-border"}
        />
      </section>
    )

  const { plan, allowances, period, usage } = account
  const pages = invoicesQuery && onInvoicesQueryChange && invoices.total > invoicesQuery.limit
  const planActions = plan.endsOn ? (
    onKeepPlan && (
      <PermissionGate allowed={mayManage} mode="disabled" reason={l.denied}>
        <Button variant="secondary" loading={busy} onClick={() => void run(onKeepPlan, l.kept(plan.name))}>
          {l.keepPlan(plan.name)}
        </Button>
      </PermissionGate>
    )
  ) : (
    <>
      {onChangePlan && (
        <PermissionGate allowed={mayManage} mode="disabled" reason={l.denied}>
          <Button variant="secondary" onClick={onChangePlan}>
            {l.changePlan}
          </Button>
        </PermissionGate>
      )}
      {onCancelPlan && (
        <AlertDialog>
          <PermissionGate allowed={mayManage} mode="disabled" reason={l.denied}>
            <AlertDialogTrigger asChild>
              {/* Neutral at rest; red is for the confirmation, where the plan is actually cancelled. */}
              <Button variant="outline" loading={busy}>
                {l.cancelPlan}
              </Button>
            </AlertDialogTrigger>
          </PermissionGate>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{l.cancelTitle(plan.name)}</AlertDialogTitle>
              <AlertDialogDescription>{l.cancelBody(formatDate(plan.renewsOn, locale))}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{l.cancelKeep}</AlertDialogCancel>
              <AlertDialogAction
                destructive
                onClick={() => void run(onCancelPlan, l.cancelled(formatDate(plan.renewsOn, locale)))}
              >
                {l.cancelPlan}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </>
  )

  return (
    <section aria-labelledby="billing-title" className="flex flex-col gap-4">
      {header}
      {/* Read out only: the plan's line is the visible answer. */}
      <p role="status" className="sr-only">
        {said}
      </p>
      <Reveal open={!!failure} className="-mt-4">
        {failure && (
          <p role="alert" className="pt-4 text-sm text-danger">
            {failure}
          </p>
        )}
      </Reveal>

      <DataState state={shown} error={error} onRetry={onRetry} labels={l.data}>
        <div className="flex flex-col gap-4">
          {overdue && overdue.count > 0 && (
            <Alert tone="warning">
              <TriangleAlert aria-hidden="true" />
              <AlertTitle>
                {overdue.count === 1 && overdue.number ? l.overdueOne(overdue.number) : l.overdueMany(overdue.count)}
              </AlertTitle>
              <AlertDescription>{l.overdueBody}</AlertDescription>
            </Alert>
          )}

          <Card className="gap-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="text-sm text-muted-foreground">{l.currentPlan}</span>
                <span className="text-2xl font-bold">{plan.name}</span>
                <span className="text-sm tabular-nums">{l.price(money(plan.price), plan.interval)}</span>
                <span className="text-sm text-muted-foreground">
                  {plan.endsOn ? l.ends(formatDate(plan.endsOn, locale)) : l.renews(formatDate(plan.renewsOn, locale))}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">{planActions}</div>
            </div>

            {allowances.length > 0 && (
              <Subsection title={l.included}>
                <div className="grid gap-4 sm:grid-cols-2">
                  {allowances.map((a) => (
                    <div key={a.label} className="flex flex-col gap-2">
                      {/* Grey until 90 % is used: only a limit that is near needs anyone's attention. */}
                      <Meter
                        label={a.label}
                        value={a.used}
                        max={a.included}
                        low={Math.ceil(a.included * 0.9)}
                        higherIsWorse
                        unit={l.of(a.included)}
                      />
                      {a.overage !== undefined && (
                        <span className="text-xs text-muted-foreground">
                          {l.overage(a.included, money(a.overage), plan.interval)}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </Subsection>
            )}
          </Card>

          {usage.length > 0 && (
            <Card>
              <Subsection title={l.usage} aside={formatRange(period.start, period.end, locale)}>
                <div className="grid gap-4 sm:grid-cols-2">
                  {usage.map((u) =>
                    u.included !== undefined ? (
                      <Meter
                        key={u.label}
                        label={u.label}
                        value={u.used}
                        max={u.included}
                        low={u.included * 0.9}
                        higherIsWorse
                        unit={l.ofUnit(u.included, u.unit)}
                      />
                    ) : (
                      <div key={u.label} className="flex items-baseline justify-between gap-4 text-sm">
                        <span className="text-muted-foreground">{u.label}</span>
                        <span className="font-medium tabular-nums">
                          {formatNumber(u.used, { locale })} {u.unit}
                        </span>
                      </div>
                    ),
                  )}
                </div>
              </Subsection>
            </Card>
          )}

          {paymentMethod}

          <Subsection
            title={l.invoices}
            variant="page"
            count={invoices.total > 0 ? invoices.total : undefined}
            locale={locale}
          >
            {invoices.total === 0 ? (
              <Card>
                <EmptyState
                  icon={FileText}
                  title={l.noInvoices}
                  description={l.noInvoicesBody(formatDate(period.end, locale))}
                />
              </Card>
            ) : (
              // One list of columns: the date is the row's title, the number and amount the line under it, the status its
              // trailing state; the PDF is the row's action in both layouts.
              <ResponsiveTable
                label={l.invoices}
                rows={invoices.items}
                rowKey={(i) => i.id}
                columns={[
                  {
                    id: "date",
                    header: l.invoiceColumns.date,
                    cell: (i) => <span className="tabular-nums">{formatDate(i.date, locale)}</span>,
                    phoneCell: (i) => formatDate(i.date, locale),
                  },
                  {
                    id: "number",
                    header: l.invoiceColumns.number,
                    cell: (i) => <span className="font-mono">{i.number}</span>,
                  },
                  {
                    id: "amount",
                    header: l.invoiceColumns.amount,
                    align: "end",
                    cell: (i) => <span className="font-medium tabular-nums">{money(i.amount)}</span>,
                    phoneCell: (i) => money(i.amount),
                  },
                  {
                    id: "status",
                    header: l.invoiceColumns.status,
                    phone: "trailing",
                    cell: (i) => (
                      <span data-status={i.status} className="contents">
                        <InlineStatus status={invoiceStatus[i.status].status}>
                          {invoiceStatusText(i, locale, l)}
                        </InlineStatus>
                      </span>
                    ),
                  },
                ]}
                rowActions={(i) => (
                  <Button variant="ghost" size="sm" asChild>
                    <Link href={i.pdfHref} download>
                      <Download aria-hidden="true" />
                      <span className="sr-only">{l.download(i.number)}</span>
                      {l.pdf}
                    </Link>
                  </Button>
                )}
              />
            )}
            {pages && (
              <Pagination
                page={invoicesQuery.page - 1}
                pageSize={invoicesQuery.limit}
                total={invoices.total}
                onPageChange={(p) => onInvoicesQueryChange({ ...invoicesQuery, page: p + 1 })}
                locale={locale}
                labels={l.pagination}
              />
            )}
          </Subsection>
        </div>
      </DataState>
    </section>
  )
}

export const sampleBilling: BillingAccount = {
  plan: { name: "Fleet Pro", price: 1490, interval: "month", renewsOn: "2026-12-01" },
  allowances: [
    { label: "Robots", used: 46, included: 50, unit: "robots", overage: 35 },
    { label: "Console seats", used: 12, included: 20, unit: "seats", overage: 15 },
  ],
  period: { start: "2026-11-01", end: "2026-11-30" },
  usage: [
    { label: "Robot-hours", used: 1842, included: 2400, unit: "h" },
    { label: "Video and map storage", used: 3.2, included: 5, unit: "TB" },
    { label: "Mission data uploaded", used: 412, unit: "GB" },
  ],
  payment: { brand: "Visa", last4: "4242", expires: "08/2028" },
  invoices: [
    {
      id: "i5",
      number: "INV-2026-0147",
      date: "2026-11-01",
      dueDate: "2026-12-01",
      amount: 1595,
      status: "due",
      pdfHref: "#invoices/INV-2026-0147.pdf",
    },
    {
      id: "i4",
      number: "INV-2026-0131",
      date: "2026-10-01",
      dueDate: "2026-11-01",
      amount: 1490,
      status: "overdue",
      pdfHref: "#invoices/INV-2026-0131.pdf",
    },
    {
      id: "i3",
      number: "INV-2026-0118",
      date: "2026-09-01",
      dueDate: "2026-10-01",
      amount: 1490,
      status: "paid",
      pdfHref: "#invoices/INV-2026-0118.pdf",
    },
    {
      id: "i2",
      number: "INV-2026-0102",
      date: "2026-08-01",
      dueDate: "2026-09-01",
      amount: 1385,
      status: "paid",
      pdfHref: "#invoices/INV-2026-0102.pdf",
    },
  ],
}

/** The same account billed in New Taiwan dollars. */
export const sampleBillingTwd: BillingAccount = {
  ...sampleBilling,
  plan: { ...sampleBilling.plan, price: 45000 },
  allowances: sampleBilling.allowances.map((a) => ({ ...a, overage: (a.overage ?? 0) * 30 })),
  invoices: sampleBilling.invoices.map((i) => ({ ...i, amount: Math.round(i.amount * 30.2) })),
}

/** The demo's card on file, passed as `paymentMethod`: brand and last four only; changes happen on the provider's page. */
function SamplePaymentMethod({ payment, onUpdate }: { payment?: BillingAccount["payment"]; onUpdate?: () => void }) {
  return (
    <Card>
      <Subsection title="Payment method">
        {payment ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex min-w-0 items-start gap-2">
              <CreditCard aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
              <span className="flex min-w-0 flex-col">
                <span className="text-sm font-medium">
                  {payment.brand} ending in <span className="tabular-nums">{payment.last4}</span>
                </span>
                <span className="text-xs text-muted-foreground tabular-nums">Expires {payment.expires}</span>
              </span>
            </span>
            <Button variant="secondary" size="sm" onClick={onUpdate}>
              Update card
            </Button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm text-muted-foreground">
              No card on file. Invoices are sent to your billing email.
            </span>
            <Button variant="secondary" size="sm" onClick={onUpdate}>
              Add card
            </Button>
          </div>
        )}
        <p className="text-xs text-muted-foreground">
          Cards are added and changed on your payment provider&apos;s page. Card numbers never pass through the console.
        </p>
      </Subsection>
    </Card>
  )
}

type SettingsBillingProps = {
  /** Defaults to the sample. */
  account?: BillingAccount
  /** ISO 4217 code every amount is in, e.g. "USD", "TWD". */
  currency?: string
  /** Formats money and dates (Intl). */
  locale?: string
  /** "loading" until the first answer; "error" when it failed. */
  status?: "ready" | "loading" | "error"
  onRetry?: () => void
  /** Go to your plan picker. */
  onChangePlan?: () => void
  /** Called after the confirmation; tell your billing provider. */
  onCancelPlan?: () => void
  /** Called when a cancelled plan is kept after all. */
  onKeepPlan?: () => void
  /** Open your payment provider's hosted page; this block never takes card details. */
  onUpdatePayment?: () => void
  linkAs?: React.ElementType
}

/**
 * Plan and billing for a fleet: plan, renewal, seats, usage, the card on file and invoices, with a confirmed cancel;
 * checkout and the card form stay on your payment provider's pages. Overdue is the only colour. This is
 * SettingsBillingContent on sample data, with the card on file as its `paymentMethod`.
 */
export function SettingsBilling({
  account = sampleBilling,
  currency = "USD",
  locale = "en-GB",
  status = "ready",
  onRetry,
  onChangePlan,
  onCancelPlan,
  onKeepPlan,
  onUpdatePayment,
  linkAs,
}: SettingsBillingProps) {
  const [endsOn, setEndsOn] = React.useState<string>()
  const { payment, invoices, ...summary } = account
  const overdue = invoices.filter((i) => i.status === "overdue")
  const seats = account.allowances.find((a) => a.unit === "seats")?.used
  return (
    <SettingsBillingContent
      account={{ ...summary, plan: { ...summary.plan, endsOn } }}
      invoices={{ items: invoices, total: invoices.length }}
      overdue={{ count: overdue.length, number: overdue[0]?.number }}
      currency={currency}
      locale={locale}
      state={status}
      onRetry={onRetry}
      linkAs={linkAs}
      onChangePlan={onChangePlan ?? (() => {})}
      onCancelPlan={async () => {
        setEndsOn(account.plan.renewsOn)
        onCancelPlan?.()
      }}
      onKeepPlan={async () => {
        setEndsOn(undefined)
        onKeepPlan?.()
      }}
      paymentMethod={<SamplePaymentMethod payment={payment} onUpdate={onUpdatePayment} />}
      labels={{
        cancelBody: (date) =>
          `Your plan stays active until ${date}. After that, robots keep running on site, but missions, reports and video stop syncing to the cloud, and ${seats ?? "all"} people lose access to the console.`,
        overdueBody:
          "Robots keep working on site. Settle it to keep reports and video syncing to the cloud; the PDF has the payment details.",
        data: {
          loading: "Loading plan and invoices",
          error: "Billing did not load",
          errorBody: "Your robots and plan are not affected. Try again, or come back in a few minutes.",
        },
      }}
    />
  )
}
