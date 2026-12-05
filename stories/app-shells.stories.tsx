import type { Meta, StoryObj } from "@storybook/react-vite"
import { ConsoleOverview } from "@/registry/syncrobotic/blocks/console-overview-demo"
import { EventLog } from "@/registry/syncrobotic/blocks/event-log-demo"
import { ListDetail } from "@/registry/syncrobotic/blocks/list-detail-demo"
import { DataCatalogContent } from "@/registry/syncrobotic/blocks/data-catalog"
import { DataCatalog } from "@/registry/syncrobotic/blocks/data-catalog-demo"
import { DatasetDetail } from "@/registry/syncrobotic/blocks/dataset-detail-demo"
import { GovernanceTodo } from "@/registry/syncrobotic/blocks/governance-todo-demo"
import { AgentChatContent, sampleAgentChatTurns } from "@/registry/syncrobotic/blocks/agent-chat"
import { AgentChat, AgentChatSheet } from "@/registry/syncrobotic/blocks/agent-chat-demo"
import { sampleAgentRun } from "@/registry/syncrobotic/blocks/agent-run-gate"
import { AgentRunGate } from "@/registry/syncrobotic/blocks/agent-run-gate-demo"
import { sampleAgentRunOutcome } from "@/registry/syncrobotic/blocks/agent-run-outcome"
import { AgentRunOutcome } from "@/registry/syncrobotic/blocks/agent-run-outcome-demo"
import {
  AgentToolPermissionsContent,
  sampleToolAgents,
  sampleToolPolicies,
} from "@/registry/syncrobotic/blocks/agent-tool-permissions"
import { AgentToolPermissions } from "@/registry/syncrobotic/blocks/agent-tool-permissions-demo"
import { SignIn } from "@/registry/syncrobotic/blocks/sign-in"
import {
  ErrorPage,
  LoadingPage,
  NoAccessPage,
  NotFoundPage,
  OfflinePage,
} from "@/registry/syncrobotic/blocks/status-pages"
import { RecordForm } from "@/registry/syncrobotic/blocks/record-form-demo"
import { SettingsPage } from "@/registry/syncrobotic/blocks/settings-page-demo"
import { UsersRoles } from "@/registry/syncrobotic/blocks/users-roles-demo"
import { DeviceEnrolmentContent, sampleEnrolmentRequests } from "@/registry/syncrobotic/blocks/device-enrolment"
import { DeviceEnrolment, deviceNav } from "@/registry/syncrobotic/blocks/device-enrolment-demo"
import { DeviceDetailContent, sampleDevice, sampleDeviceLicences } from "@/registry/syncrobotic/blocks/device-detail"
import { DeviceDetail } from "@/registry/syncrobotic/blocks/device-detail-demo"
import { OfflineLicence } from "@/registry/syncrobotic/blocks/offline-licence-demo"
import { ProjectMembers } from "@/registry/syncrobotic/blocks/project-members-demo"
import { PermissionMatrix } from "@/registry/syncrobotic/blocks/permission-matrix-demo"
import { WebhookDeliveries } from "@/registry/syncrobotic/blocks/webhook-deliveries-demo"
import { TenantAdmin } from "@/registry/syncrobotic/blocks/tenant-admin-demo"
import { PlatformHealth } from "@/registry/syncrobotic/blocks/platform-health-demo"
import { permissionsFrom } from "@/registry/syncrobotic/ui/permission-gate"
import { MapWorkspace } from "@/registry/syncrobotic/blocks/map-workspace-demo"
import { TopBarShell } from "@/registry/syncrobotic/blocks/top-bar-shell"
import { AppShell, sampleUser } from "@/registry/syncrobotic/blocks/app-shell"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/syncrobotic/ui/tabs"
import { ActionRailColumnHeader, ActionRailShell } from "@/registry/syncrobotic/blocks/action-rail-shell"
import { ActionRailWorkspaceDemo } from "./action-rail-workspace-demo"
import { MissionSchedule } from "@/registry/syncrobotic/blocks/mission-schedule-demo"
import { UsersInvitations } from "@/registry/syncrobotic/blocks/users-invitations-demo"
import { UsersAuditLog } from "@/registry/syncrobotic/blocks/users-audit-log-demo"
import { IncidentQueue } from "@/registry/syncrobotic/blocks/incident-queue-demo"
import { IncidentDetail } from "@/registry/syncrobotic/blocks/incident-detail-demo"
import { MaintenanceDue } from "@/registry/syncrobotic/blocks/maintenance-due-demo"
import { MaintenanceWorkOrder } from "@/registry/syncrobotic/blocks/maintenance-work-order-demo"
import { RolloutOverview } from "@/registry/syncrobotic/blocks/rollout-overview-demo"
import { RolloutPlan } from "@/registry/syncrobotic/blocks/rollout-plan-demo"
import { AgentRuns } from "@/registry/syncrobotic/blocks/agent-runs-demo"
import { AgentTrace } from "@/registry/syncrobotic/blocks/agent-trace-demo"
import { AgentApproval } from "@/registry/syncrobotic/blocks/agent-approval-demo"
import { AuthPasskey } from "@/registry/syncrobotic/blocks/auth-passkey"
import { AuthInvite } from "@/registry/syncrobotic/blocks/auth-invite"
import { AuthTwoFactor } from "@/registry/syncrobotic/blocks/auth-2fa"
import { AppShellMobileTabs, sampleTabs } from "@/registry/syncrobotic/blocks/app-shell-mobile-tabs"
import {
  AppShellControl,
  sampleControlRobots,
  sampleControlTabs,
} from "@/registry/syncrobotic/blocks/app-shell-control"
import * as React from "react"
import { Info, Siren } from "lucide-react"
import { Button } from "@/registry/syncrobotic/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/registry/syncrobotic/ui/alert-dialog"
import { placeholderPhoto } from "./placeholder-photos"

// Whole screens for internal tools, full screen like a real page. The docs site frames them at desktop, tablet and phone widths.
const meta: Meta = { title: "App shells", parameters: { layout: "fullscreen", frame: "page" } }
export default meta
type S = StoryObj

export const OperationsConsole: S = { render: () => <ConsoleOverview /> }
export const RobotListAndDetail: S = { render: () => <ListDetail /> }
export const EventLogScreen: S = { render: () => <EventLog /> }
export const MapWorkspaceScreen: S = { render: () => <MapWorkspace /> }

export const DataCatalogScreen: S = { render: () => <DataCatalog /> }
export const DatasetDetailScreen: S = { render: () => <DatasetDetail /> }
export const GovernanceTodoScreen: S = { render: () => <GovernanceTodo /> }
// The catalog's content in a product's own frame: DataCatalogContent has no shell of its own.
export const DataCatalogInTopBarShell: S = {
  render: () => (
    <TopBarShell
      product="DataCore"
      links={[
        { label: "Catalog", href: "#catalog" },
        { label: "Releases", href: "#releases" },
        { label: "Governance", href: "#governance" },
      ]}
      current="#catalog"
      user={sampleUser}
    >
      <DataCatalogContent />
    </TopBarShell>
  ),
}
// For people who only read the list: no row actions, the rows keep their layout.
export const GovernanceTodoReadOnly: S = { render: () => <GovernanceTodo readOnly /> }
export const SettingsScreen: S = { render: () => <SettingsPage /> }
export const RecordFormScreen: S = { render: () => <RecordForm /> }
export const UsersRolesScreen: S = { render: () => <UsersRoles /> }
export const DeviceEnrolmentScreen: S = { render: () => <DeviceEnrolment /> }
// A viewer who may read the queue but not decide: Approve and Reject stay, disabled, with the permission they need.
export const DeviceEnrolmentReadOnly: S = {
  render: () => (
    <AppShell product="Device console" nav={deviceNav} current="#enrolment" title="Devices" user={sampleUser}>
      <DeviceEnrolmentContent
        headingLevel={2}
        requests={{ items: sampleEnrolmentRequests, total: sampleEnrolmentRequests.length }}
        counts={{ all: 4, pending: 3, "awaiting-claim": 1 }}
        defaultSelectedId="r2"
        rejectCooldownMs={7 * 86_400_000}
        now={Date.parse("2026-11-21T14:00:00Z")}
        timeZone="Asia/Taipei"
        can={permissionsFrom(["devices:read"])}
        onApprove={async () => {}}
        onReject={async () => {}}
      />
    </AppShell>
  ),
}
export const DeviceDetailScreen: S = { render: () => <DeviceDetail /> }
// Air-gapped: no check-ins, no report, no colour; the licence is signed here and carried to it.
export const DeviceDetailAirGapped: S = {
  render: () => (
    <AppShell product="Device console" nav={deviceNav} current="#devices" title="Devices" user={sampleUser}>
      <DeviceDetailContent
        headingLevel={2}
        device={{
          ...sampleDevice,
          name: "Hsinchu lab 4",
          connectivity: "air-gapped",
          source: "Added by hand from its machine code",
          lastSeenAt: null,
        }}
        thresholds={{ laggingAfterMs: 2 * 60_000, staleAfterMs: 10 * 60_000 }}
        licences={sampleDeviceLicences.slice(0, 1)}
        now={Date.parse("2026-11-21T14:00:00Z")}
        timeZone="Asia/Taipei"
        onIssueLicence={() => {}}
        onRevoke={async () => {}}
        onRemove={async () => {}}
      />
    </AppShell>
  ),
}
export const OfflineLicenceScreen: S = { render: () => <OfflineLicence /> }
export const ProjectMembersScreen: S = { render: () => <ProjectMembers /> }
export const PermissionMatrixScreen: S = { render: () => <PermissionMatrix /> }
export const WebhookDeliveriesScreen: S = { render: () => <WebhookDeliveries /> }
export const TenantAdminScreen: S = { render: () => <TenantAdmin /> }
export const PlatformHealthScreen: S = { render: () => <PlatformHealth /> }
export const SignInScreen: S = { render: () => <SignIn /> }
export const NotFoundScreen: S = { render: () => <NotFoundPage /> }
export const NoAccessScreen: S = { render: () => <NoAccessPage permission="audit-logs:read" /> }
export const ErrorScreen: S = { render: () => <ErrorPage reference="a7f3-22c1" /> }
export const OfflineScreen: S = { render: () => <OfflinePage /> }
export const LoadingScreen: S = { render: () => <LoadingPage /> }
// A 404 inside a product's frame: the shell's <main> holds it (no second main), the top bar has no page title so the page
// gives the h1, and the ways out are links.
export const NotFoundInTopBarShell: S = {
  render: () => (
    <TopBarShell
      product="DataCore"
      links={[
        { label: "Catalog", href: "#catalog" },
        { label: "Releases", href: "#releases" },
      ]}
      user={sampleUser}
    >
      <NotFoundPage
        fill="parent"
        as="h1"
        primary={{ label: "Go to catalog", href: "#catalog" }}
        secondary={{ label: "Search datasets", href: "#search" }}
      />
    </TopBarShell>
  ),
}

// The top-bar shell as a product mounts it: its own skip link to <main> (its id is "main"; `mainId` changes it) and a
// logo that goes home ("/"), not to the first link. On a phone, following a link in the drawer closes it.
export const TopBarShellScreen: S = {
  render: () => (
    <>
      <TopBarShell
        product="Fleet portal"
        home="/"
        links={[
          { label: "Robots", href: "#robots" },
          { label: "Sites", href: "#sites" },
          { label: "Reports", href: "#reports" },
        ]}
        current="#robots"
        user={sampleUser}
      >
        <div className="flex h-64 items-center justify-center rounded-md text-sm text-muted-foreground ring-1 ring-border">
          Your page
        </div>
      </TopBarShell>
    </>
  ),
}

// A long detail page in the top-bar shell: TabsList sticky pins the tab row under the floating bar (--shell-top) once the
// page scrolls, so another tab is one tap away from anywhere in the first.
export const TopBarShellStickyTabs: S = {
  render: () => (
    <TopBarShell
      product="DataCore"
      links={[
        { label: "Catalog", href: "#catalog" },
        { label: "Releases", href: "#releases" },
        { label: "Governance", href: "#governance" },
      ]}
      current="#catalog"
      user={sampleUser}
    >
      <div className="flex flex-col gap-6">
        <h1 className="text-3xl font-bold">Night parking lot people</h1>
        <Tabs defaultValue="overview">
          <TabsList sticky aria-label="Dataset">
            {["Overview", "Browse", "Stats", "Versions", "Lineage", "Compliance"].map((t) => (
              <TabsTrigger key={t} value={t.toLowerCase()}>
                {t}
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value="overview" className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {Array.from({ length: 48 }, (_, i) => (
              <div
                key={i}
                className="flex aspect-video items-end rounded-sm bg-muted p-2 font-mono text-xs text-muted-foreground"
              >
                frame-{String(1024 + i * 37).padStart(6, "0")}
              </div>
            ))}
          </TabsContent>
          {["browse", "stats", "versions", "lineage", "compliance"].map((v) => (
            <TabsContent key={v} value={v} className="text-sm text-muted-foreground">
              {v}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </TopBarShell>
  ),
}

// The action-rail shell as a full-screen workspace (#343, #312): history | main | controls from 1280 px, the history in a
// Sheet from the top bar below that, the fields after main and the rail as the bottom bar on phones (this frame).
export const ActionRailWorkspace: S = { render: () => <ActionRailWorkspaceDemo /> }

// The same workspace with resizable columns: drag the gap beside the history or the controls, or focus it and press ← →.
// The controls' width is kept in this browser; below 1024 px the page is the same as without.
export const ActionRailResizable: S = { render: () => <ActionRailWorkspaceDemo resizable /> }

// A monitoring console: the cameras in the leading column, as large as the site map in main (`width: "fill"`, from
// 1536 px; below that the column keeps 288 px so the map keeps its room).
const cameras = ["Lobby", "Loading bay", "Aisle 3", "Stairwell B"]
export const ActionRailLeadingFill: S = {
  render: () => (
    <ActionRailShell
      title="HQ building, 1F"
      leading={{
        title: "Cameras",
        width: "fill",
        children: (
          <ul className="grid gap-2 sm:grid-cols-2">
            {cameras.map((name, i) => (
              <li key={name} className="flex flex-col gap-1">
                <img
                  src={placeholderPhoto(i + 3, name)}
                  alt={`${name} camera`}
                  className="aspect-video w-full rounded-sm object-cover"
                />
                <span className="text-xs text-muted-foreground">{name}</span>
              </li>
            ))}
          </ul>
        ),
      }}
      panel={{ title: "Incident", children: <p className="text-sm text-muted-foreground">No open incident.</p> }}
      step={{ title: "Patrol the floor", description: "Dog-01 walks the route and reports what it sees." }}
      primary={{ label: "Start patrol" }}
    >
      <ActionRailColumnHeader title="Site map" />
      <img
        src={placeholderPhoto(11, "Site map")}
        alt="Site map of the first floor"
        className="aspect-video w-full rounded-sm object-cover"
      />
    </ActionRailShell>
  ),
}

// A title the viewer may rename (onTitleChange): plain at rest, a field on a click, Enter or F2.
function EditableTitleRail() {
  const [title, setTitle] = React.useState("Batch 12 · loading dock")
  return (
    <ActionRailShell
      title={title}
      onTitleChange={setTitle}
      onBack={() => {}}
      step={{ title: "Review 24 new labels", description: "Check each box before it is trained on." }}
      primary={{ label: "Start review" }}
      secondary={[{ label: "Export labels" }]}
    >
      <p className="text-sm text-muted-foreground">Click the title to rename the batch.</p>
    </ActionRailShell>
  )
}
export const ActionRailEditableTitle: S = { render: () => <EditableTitleRail /> }

// A step whose consequence is an alarm: the primary in the danger tone (a tint with a danger edge and words, never the
// stop's solid red), named for what it does, and confirmed in an AlertDialog before anything sounds.
function ConfirmFireRail() {
  const [confirming, setConfirming] = React.useState(false)
  return (
    <>
      <ActionRailShell
        title="Lobby · suspected fire"
        step={{ title: "Confirm the fire", description: "Sounds the site alarm and alerts the fire brigade." }}
        primary={{ label: "Confirm fire and alert", icon: Siren, tone: "danger", onSelect: () => setConfirming(true) }}
        secondary={[{ label: "Not a fire" }]}
      >
        <img
          src={placeholderPhoto(5, "Lobby camera")}
          alt="Lobby camera"
          className="aspect-video w-full rounded-sm object-cover"
        />
      </ActionRailShell>
      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sound the site alarm?</AlertDialogTitle>
            <AlertDialogDescription>
              Everyone in the building is told to leave, and the fire brigade is called.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep checking</AlertDialogCancel>
            <AlertDialogAction destructive>Sound the alarm</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
export const ActionRailDangerPrimary: S = { render: () => <ConfirmFireRail /> }

// A rail with several rows on a short screen: compact rows (36 px with a mouse, 44 on touch), one with a hint.
export const ActionRailCompactSecondary: S = {
  render: () => (
    <ActionRailShell
      title="Job 118 · warehouse shelves"
      step={{ title: "Label this picture", description: "Tick every class you can see." }}
      primary={{ label: "Next picture" }}
      secondarySize="sm"
      secondary={[
        { label: "Skip" },
        { label: "Undo the last picture" },
        { label: "This one is unusable", hint: "Asks before it marks the picture unusable." },
        { label: "Help" },
      ]}
    >
      <img
        src={placeholderPhoto(4, "Warehouse shelves")}
        alt="Warehouse shelves"
        className="aspect-video w-full rounded-sm object-cover"
      />
    </ActionRailShell>
  ),
}

// A destructive secondary goes last, in danger words; the press opens a confirmation.
export const ActionRailDangerSecondary: S = {
  render: () => (
    <ActionRailShell
      title="Job 118 · warehouse shelves"
      step={{ title: "Label the shelves", description: "42 of 120 pictures labelled." }}
      primary={{ label: "Continue labelling" }}
      secondary={[{ label: "Export labels" }, { label: "Help" }, { label: "Delete this job", tone: "danger" }]}
    >
      <img
        src={placeholderPhoto(3, "Warehouse shelves")}
        alt="Warehouse shelves"
        className="aspect-video w-full rounded-sm object-cover"
      />
    </ActionRailShell>
  ),
}

// A help button beside the actions (`trailing`): at the end of the first row on wide screens, after the primary on
// phones. It adds no height.
const helpButton = (
  <Button variant="ghost" size="icon" aria-label="How to label">
    <Info />
  </Button>
)
export const ActionRailTrailing: S = {
  render: () => (
    <ActionRailShell
      title="Job 118 · warehouse shelves"
      step={{ title: "Label this picture", description: "Tick every class you can see." }}
      primary={{ label: "Next picture" }}
      secondary={[{ label: "Skip" }, { label: "Undo the last picture" }]}
      trailing={helpButton}
    >
      <img
        src={placeholderPhoto(4, "Warehouse shelves")}
        alt="Warehouse shelves"
        className="aspect-video w-full rounded-sm object-cover"
      />
    </ActionRailShell>
  ),
}
// With only a primary, the help button follows it.
export const ActionRailTrailingPrimaryOnly: S = {
  render: () => (
    <ActionRailShell
      title="Job 118 · warehouse shelves"
      step={{ title: "Label this picture", description: "Tick every class you can see." }}
      primary={{ label: "Next picture" }}
      trailing={helpButton}
    >
      <img
        src={placeholderPhoto(4, "Warehouse shelves")}
        alt="Warehouse shelves"
        className="aspect-video w-full rounded-sm object-cover"
      />
    </ActionRailShell>
  ),
}

// A conversation with the fleet's assistant (agent-chat): settled turns, so the picture is the same on every run. Send a
// question and the scripted answer streams in; Stop ends it as Stopped.
export const AgentChatScreen: S = { render: () => <AgentChat /> }
// A new conversation: the suggested prompts as chips; one press sends it.
export const AgentChatEmpty: S = { render: () => <AgentChat defaultTurns={[]} /> }
// The copilot: an ordinary page with Ask the assistant in its top bar, the conversation in a sheet on the right.
export const AgentChatSheetOpen: S = { render: () => <AgentChatSheet defaultOpen focusOnOpen={false} /> }
// The conversation alone, in a product's own frame: here a card 32 rem tall.
export const AgentChatInOwnFrame: S = {
  render: () => (
    <div className="p-4">
      <div className="flex h-128 flex-col overflow-hidden rounded-md bg-card ring-1 ring-border">
        <AgentChatContent turns={sampleAgentChatTurns} onSend={() => {}} />
      </div>
    </div>
  ),
}

// An agent run waiting at its approval gate (agent-run-gate): nothing runs until a decision, so the picture is still.
// Approve and the remaining steps run one by one; Deny skips the held step and the steps that depend on it.
export const AgentRunGateWaiting: S = { render: () => <AgentRunGate /> }
// The same gate past its expiry: nothing applied itself, and the buttons are gone.
export const AgentRunGateExpired: S = {
  render: () => (
    <AgentRunGate
      run={{
        ...sampleAgentRun,
        steps: sampleAgentRun.steps.map((s) =>
          s.approval ? { ...s, approval: { ...s.approval, expiresInMin: 0 } } : s,
        ),
      }}
    />
  ),
}
// A fleet run's result robot by robot (agent-run-outcome): failures and the robot nobody confirmed first, Retry failed above.
export const AgentRunOutcomeScreen: S = { render: () => <AgentRunOutcome /> }
// Nothing failed: Retry failed is disabled and says why.
export const AgentRunOutcomeAllDone: S = {
  render: () => (
    <AgentRunOutcome
      run={{
        ...sampleAgentRunOutcome,
        robots: sampleAgentRunOutcome.robots.map((r) =>
          r.result === "failed" || r.result === "unverified"
            ? { ...r, result: "succeeded" as const, detail: "Docked at Dock 4" }
            : r,
        ),
      }}
    />
  ),
}
// Which tools each agent may call (agent-tool-permissions): the saved policies, nothing changed yet, so the picture is the
// same on every run. Tools that move a robot show Auto unavailable and say why.
export const AgentToolPermissionsScreen: S = { render: () => <AgentToolPermissions /> }
// The content alone in a product's own frame, with no calls yet: the audit's empty state.
export const AgentToolPermissionsInOwnFrame: S = {
  render: () => (
    <div className="p-4">
      <AgentToolPermissionsContent
        agents={sampleToolAgents}
        policies={sampleToolPolicies}
        onSave={async () => {}}
        calls={{ items: [], total: 0 }}
      />
    </div>
  ),
}

// Each controlled block on its demo's sample data, the clock fixed by the demo, so the picture is the same on every run.
export const MissionScheduleScreen: S = { render: () => <MissionSchedule /> }
export const UsersInvitationsScreen: S = { render: () => <UsersInvitations /> }
export const UsersAuditLogScreen: S = { render: () => <UsersAuditLog /> }
export const IncidentQueueScreen: S = { render: () => <IncidentQueue /> }
export const IncidentDetailScreen: S = { render: () => <IncidentDetail /> }
export const MaintenanceDueScreen: S = { render: () => <MaintenanceDue /> }
export const MaintenanceWorkOrderScreen: S = { render: () => <MaintenanceWorkOrder /> }
export const RolloutOverviewScreen: S = { render: () => <RolloutOverview /> }
export const RolloutPlanScreen: S = { render: () => <RolloutPlan /> }
export const AgentRunsScreen: S = { render: () => <AgentRuns /> }
export const AgentTraceScreen: S = { render: () => <AgentTrace /> }
export const AgentApprovalScreen: S = { render: () => <AgentApproval /> }
export const AuthPasskeyScreen: S = { render: () => <AuthPasskey /> }
export const AuthInviteScreen: S = { render: () => <AuthInvite /> }
export const AuthTwoFactorScreen: S = { render: () => <AuthTwoFactor /> }

// The phone shells, with a short page each: the fleet console's tabs, and the app that controls one robot.
const page = <p className="py-6 text-sm text-muted-foreground">Patrol dog 7F3A is on round 4 of 6 at the North gate.</p>
export const AppShellMobileTabsScreen: S = {
  render: () => (
    <AppShellMobileTabs
      product="Fleet console"
      tabs={sampleTabs}
      defaultTab="robots"
      onSearch={() => {}}
      user={sampleUser}
      onUserClick={() => {}}
    >
      {page}
    </AppShellMobileTabs>
  ),
}
export const AppShellControlScreen: S = {
  render: () => (
    <AppShellControl robots={sampleControlRobots} tabs={sampleControlTabs} updated="14:06:31" onStop={() => {}}>
      {page}
    </AppShellControl>
  ),
}
