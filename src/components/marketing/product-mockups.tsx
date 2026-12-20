/**
 * Illustrations of the Orgaflow panel, drawn with HTML/SVG instead of
 * screenshots so they stay sharp, light, and in step with the real UI
 * (same tokens, same sidebar, same status pills).
 * Sample data only. Every mockup is decorative (aria-hidden); the caller
 * describes it in text.
 */
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  FileText,
  LayoutDashboard,
  ListTodo,
  Paperclip,
  Search,
  Settings,
  ShoppingBag,
  Users,
  Wallet,
} from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Frame                                                               */
/* ------------------------------------------------------------------ */

export function BrowserFrame({
  url = "orgaflow.dev/app",
  children,
  className,
}: {
  url?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "overflow-hidden rounded-2xl border border-border bg-card shadow-[0_32px_64px_-24px_rgb(49_46_129/0.28),0_0_0_1px_rgb(16_24_40/0.02)]",
        className,
      )}
    >
      <div className="flex items-center gap-3 border-b border-border bg-muted/60 px-4 py-2.5">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
        </div>
        <div className="mx-auto w-full max-w-[14rem] rounded-md bg-card px-2 py-0.5 text-center text-[10px] text-muted-foreground">
          {url}
        </div>
        <div className="w-8" />
      </div>
      {children}
    </div>
  );
}

const NAV = [
  { Icon: LayoutDashboard, label: "Dashboard", group: 0 },
  { Icon: Users, label: "Customers", group: 0 },
  { Icon: ShoppingBag, label: "Items", group: 0 },
  { Icon: FileText, label: "Estimates", group: 1 },
  { Icon: BookOpen, label: "Invoices", group: 1 },
  { Icon: Wallet, label: "Payments", group: 1 },
  { Icon: CalendarDays, label: "Schedule", group: 1 },
  { Icon: ListTodo, label: "Tasks", group: 1 },
  { Icon: BarChart3, label: "Reports", group: 2 },
  { Icon: Settings, label: "Settings", group: 2 },
];

function AppSidebar({ active }: { active: string }) {
  return (
    <div className="hidden w-40 shrink-0 flex-col border-r border-border bg-sidebar md:flex">
      <div className="px-3 pb-2 pt-3">
        <p className="text-[12px] font-semibold tracking-tight text-foreground">
          orgaflow
        </p>
        <div className="mt-2.5 border-t border-sidebar-border pt-2">
          <p className="truncate text-[11px] font-medium text-foreground">
            Maple Services
          </p>
          <p className="text-[9.5px] text-muted-foreground">Scale plan</p>
        </div>
      </div>
      <ul className="flex flex-col gap-px px-1.5">
        {NAV.map(({ Icon, label, group }, i) => (
          <li key={label}>
            {i > 0 && NAV[i - 1].group !== group ? (
              group === 1 ? (
                <p className="px-1.5 pb-0.5 pt-2.5 text-[9px] text-muted-foreground">
                  Sales & work
                </p>
              ) : (
                <div className="mx-1.5 my-1.5 border-t border-sidebar-border" />
              )
            ) : null}
            <span
              className={cn(
                "flex items-center gap-2 rounded-md px-1.5 py-[5px] text-[10.5px]",
                label === active
                  ? "bg-accent font-medium text-accent-foreground"
                  : "text-sidebar-foreground",
              )}
            >
              <Icon
                strokeWidth={1.75}
                className={cn(
                  "h-3 w-3",
                  label === active ? "text-primary" : "text-muted-foreground",
                )}
              />
              {label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MockFrame({
  active,
  title,
  subtitle,
  children,
}: {
  active: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-[22rem] bg-background text-left text-foreground">
      <AppSidebar active={active} />
      <div className="min-w-0 flex-1">
        <div className="flex h-8 items-center justify-between border-b border-border px-4">
          <span className="text-[10.5px] font-medium">{active}</span>
          <span className="hidden items-center gap-1.5 rounded-md border border-border bg-card px-1.5 py-0.5 text-[9.5px] text-muted-foreground sm:flex">
            <Search className="h-2.5 w-2.5" />
            Jump to…
            <span className="ml-4 tabular-nums">⌘K</span>
          </span>
        </div>
        <div className="p-4">
          <div className="mb-3">
            <p className="text-[15px] font-semibold leading-tight text-foreground">
              {title}
            </p>
            <p className="text-[10px] text-muted-foreground">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

const STATUS_STYLES = {
  Paid: "bg-emerald-50 text-emerald-700 ring-emerald-200 [--dot:theme(colors.emerald.500)]",
  Approved:
    "bg-emerald-50 text-emerald-700 ring-emerald-200 [--dot:theme(colors.emerald.500)]",
  Viewed:
    "bg-violet-50 text-violet-700 ring-violet-200 [--dot:theme(colors.violet.500)]",
  Sent: "bg-blue-50 text-blue-700 ring-blue-200 [--dot:theme(colors.blue.500)]",
  Overdue:
    "bg-rose-50 text-rose-700 ring-rose-200 [--dot:theme(colors.rose.500)]",
  Draft:
    "bg-slate-50 text-slate-600 ring-slate-200 [--dot:theme(colors.slate.400)]",
  Partial:
    "bg-amber-50 text-amber-700 ring-amber-200 [--dot:theme(colors.amber.500)]",
} as const;

export function StatusPill({ status }: { status: keyof typeof STATUS_STYLES }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-1.5 py-px text-[9.5px] font-medium ring-1 ring-inset",
        STATUS_STYLES[status],
      )}
    >
      <span className="h-1 w-1 rounded-full bg-[var(--dot)]" />
      {status}
    </span>
  );
}

function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-card shadow-[0_1px_2px_rgb(16_24_40/0.05)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

function CardTitle({ children }: { children: ReactNode }) {
  return (
    <p className="border-b border-border px-3 py-2 text-[10.5px] font-semibold">
      {children}
    </p>
  );
}

const num = "tabular-nums font-medium";

/* ------------------------------------------------------------------ */
/* Dashboard                                                           */
/* ------------------------------------------------------------------ */

const FIGURES = [
  { label: "Open invoices", value: "9" },
  { label: "Estimates out", value: "12" },
  { label: "Customers", value: "148" },
  { label: "Collected this month", value: "$18,420" },
];

// Monthly payments sample, in thousands.
const REVENUE = [4.2, 5.1, 4.8, 6.4, 7.1, 6.6, 8.2, 9.4, 8.9, 11.2, 12.6, 14.1];

/** Bar chart of the last 12 months, current month in full green. */
export function RevenueChart() {
  const max = 15;
  const width = 600;
  const height = 150;
  const slot = width / REVENUE.length;
  const bar = slot * 0.62;
  return (
    <svg
      viewBox={`0 0 ${width} ${height + 4}`}
      className="h-auto w-full"
      preserveAspectRatio="none"
    >
      <title>Payments received over the last 12 months</title>
      {[0, 1, 2, 3].map((i) => (
        <line
          key={i}
          x1="0"
          x2={width}
          y1={2 + i * 50}
          y2={2 + i * 50}
          stroke="hsl(var(--border))"
        />
      ))}
      {REVENUE.map((v, i) => {
        const h = (v / max) * height;
        return (
          <rect
            // biome-ignore lint/suspicious/noArrayIndexKey: static sample data
            key={i}
            x={i * slot + (slot - bar) / 2}
            y={height + 2 - h}
            width={bar}
            height={h}
            rx="4"
            fill={
              i === REVENUE.length - 1
                ? "hsl(var(--primary))"
                : "hsl(var(--primary) / 0.18)"
            }
          />
        );
      })}
      <line
        x1="0"
        x2={width}
        y1={height + 2}
        y2={height + 2}
        stroke="hsl(var(--border))"
      />
    </svg>
  );
}

const UNPAID = [
  {
    no: "INV-0139",
    client: "Harbor Dental",
    due: "Nov 12",
    amount: "1,240.00",
    status: "Overdue",
  },
  {
    no: "INV-0141",
    client: "Northside Gym",
    due: "Nov 28",
    amount: "560.00",
    status: "Viewed",
  },
  {
    no: "INV-0142",
    client: "Maple Street Bakery",
    due: "Nov 30",
    amount: "460.20",
    status: "Partial",
  },
] as const;

const ACTIVITY = [
  {
    mark: "bg-emerald-500",
    text: "EST-0142 approved",
    who: "Maple Street Bakery",
    when: "2m",
  },
  {
    mark: "bg-emerald-500",
    text: "Payment received",
    who: "Blue Fern Café",
    when: "1h",
  },
  {
    mark: "bg-slate-400",
    text: "Task created",
    who: "Clean exhaust hood · Dana",
    when: "1h",
  },
  {
    mark: "bg-slate-400",
    text: "EST-0145 opened by client",
    who: "Harbor Dental",
    when: "3h",
  },
];

export function DashboardMock() {
  return (
    <MockFrame
      active="Dashboard"
      title="Maple Services"
      subtitle="Monday, November 16"
    >
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border lg:grid-cols-4">
        {FIGURES.map(({ label, value }) => (
          <div key={label} className="bg-card px-3 py-2">
            <p className="text-[9.5px] text-muted-foreground">{label}</p>
            <p className={cn("mt-0.5 text-[17px] font-medium", num)}>{value}</p>
          </div>
        ))}
      </div>
      <div className="mt-2.5 grid gap-2.5 lg:grid-cols-2">
        <Card>
          <CardTitle>Unpaid invoices</CardTitle>
          {UNPAID.map(({ no, client, due, amount, status }) => (
            <div
              key={no}
              className="flex items-center gap-2 border-b border-border px-3 py-1.5 text-[10px] last:border-b-0"
            >
              <span className={cn("text-muted-foreground", num)}>{no}</span>
              <span className="min-w-0 flex-1 truncate">{client}</span>
              <span
                className={cn(
                  "hidden sm:inline",
                  status === "Overdue"
                    ? "text-red-700"
                    : "text-muted-foreground",
                )}
              >
                Due {due}
              </span>
              <span className={num}>{amount}</span>
              <StatusPill status={status} />
            </div>
          ))}
        </Card>
        <Card>
          <CardTitle>Latest activity</CardTitle>
          {ACTIVITY.map(({ mark, text, who, when }) => (
            <div
              key={text}
              className="flex items-baseline gap-2 border-b border-border px-3 py-1.5 text-[10px] last:border-b-0"
            >
              <span
                className={cn(
                  "h-1 w-1 shrink-0 -translate-y-0.5 rounded-full",
                  mark,
                )}
              />
              <span className="min-w-0 flex-1 truncate">
                {text}
                <span className="text-muted-foreground"> · {who}</span>
              </span>
              <span className={cn("text-muted-foreground", num)}>{when}</span>
            </div>
          ))}
        </Card>
      </div>
      <Card className="mt-2.5">
        <div className="flex items-baseline justify-between border-b border-border px-3 py-2 text-[10.5px]">
          <span className="font-semibold">Payments received</span>
          <span className="text-muted-foreground">
            12 months{" "}
            <span className={cn("ml-1 text-foreground", num)}>$98,600</span>
          </span>
        </div>
        <div className="px-3 pb-2 pt-3">
          <RevenueChart />
        </div>
      </Card>
    </MockFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Estimates list + client approval                                    */
/* ------------------------------------------------------------------ */

const ESTIMATES = [
  {
    no: "EST-0145",
    client: "Harbor Dental",
    amount: "2,400.00",
    status: "Viewed",
  },
  {
    no: "EST-0144",
    client: "Northside Gym",
    amount: "1,150.00",
    status: "Sent",
  },
  {
    no: "EST-0142",
    client: "Maple Street Bakery",
    amount: "860.00",
    status: "Approved",
  },
  {
    no: "EST-0139",
    client: "Blue Fern Café",
    amount: "540.00",
    status: "Draft",
  },
] as const;

export function EstimatesMock() {
  return (
    <MockFrame active="Estimates" title="Estimates" subtitle="4 this week">
      <div className="grid gap-3 lg:grid-cols-[1.25fr_1fr]">
        <Card className="self-start">
          {ESTIMATES.map(({ no, client, amount, status }) => (
            <div
              key={no}
              className="flex items-center gap-2.5 border-b border-border px-3 py-2 text-[10.5px] last:border-b-0"
            >
              <span className={cn("text-muted-foreground", num)}>{no}</span>
              <span className="min-w-0 flex-1 truncate">{client}</span>
              <span className={num}>{amount}</span>
              <StatusPill status={status} />
            </div>
          ))}
        </Card>
        <ClientApprovalCard />
      </div>
    </MockFrame>
  );
}

/** The page a client sees when they open an estimate link. */
export function ClientApprovalCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-card p-4 text-left text-foreground",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold">Maple Services</p>
          <p className={cn("text-[9.5px] text-muted-foreground", num)}>
            Estimate EST-0142
          </p>
        </div>
        <StatusPill status="Viewed" />
      </div>
      <div className="mt-3 space-y-1.5 border-y border-border py-2.5 text-[10.5px]">
        <div className="flex justify-between gap-3">
          <span>Exhaust hood cleaning</span>
          <span className={num}>680.00</span>
        </div>
        <div className="flex justify-between gap-3">
          <span>Filter replacement × 4</span>
          <span className={num}>180.00</span>
        </div>
        <div className="flex items-center gap-1.5 pt-0.5 text-[9.5px] text-muted-foreground">
          <Paperclip className="h-2.5 w-2.5" /> site-photos.pdf
        </div>
      </div>
      <div className="mt-2.5 flex items-baseline justify-between">
        <span className="text-[10.5px] text-muted-foreground">Total</span>
        <span className={cn("text-[17px] font-medium", num)}>$860.00</span>
      </div>
      <div className="mt-3 grid grid-cols-[1fr_2fr] gap-1.5">
        <span className="rounded-md border border-input py-1.5 text-center text-[10.5px]">
          Decline
        </span>
        <span className="rounded-md bg-primary py-1.5 text-center text-[10.5px] font-medium text-primary-foreground">
          Approve estimate
        </span>
      </div>
      <p className="mt-2 text-center text-[9px] text-muted-foreground">
        No account needed to approve
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Invoice                                                             */
/* ------------------------------------------------------------------ */

export function InvoiceMock() {
  return (
    <MockFrame
      active="Invoices"
      title="INV-0142"
      subtitle="Created from EST-0142"
    >
      <div className="grid gap-3 lg:grid-cols-[1.3fr_1fr]">
        <Card className="p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[12px] font-semibold">Maple Street Bakery</p>
              <p className="text-[9.5px] text-muted-foreground">
                Due Nov 30, 2026
              </p>
            </div>
            <StatusPill status="Partial" />
          </div>
          <div className="mt-3 space-y-1.5 text-[10.5px]">
            {[
              ["Exhaust hood cleaning", "680.00"],
              ["Filter replacement × 4", "180.00"],
              ["Tax (7%)", "60.20"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between">
                <span>{k}</span>
                <span className={num}>{v}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-baseline justify-between border-t border-border pt-2.5">
            <span className="text-[10.5px] text-muted-foreground">
              Balance due
            </span>
            <span className={cn("text-[17px] font-medium", num)}>$460.20</span>
          </div>
          <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-muted">
            <div className="h-full w-1/2 bg-primary" />
          </div>
          <p className={cn("mt-1 text-[9.5px] text-muted-foreground", num)}>
            460.00 of 920.20 paid
          </p>
        </Card>
        <div className="flex flex-col gap-2.5">
          <Card>
            <CardTitle>Payments</CardTitle>
            <div className="flex justify-between px-3 py-2 text-[10.5px]">
              <span>Bank transfer · Nov 14</span>
              <span className={num}>460.00</span>
            </div>
          </Card>
          <Card>
            <CardTitle>PDF template</CardTitle>
            <div className="grid grid-cols-3 gap-1.5 p-2.5">
              {["Classic", "Modern", "Minimal"].map((t, i) => (
                <div
                  key={t}
                  className={cn(
                    "rounded-md border p-1.5 text-center text-[9px]",
                    i === 1
                      ? "border-primary font-medium text-foreground shadow-[inset_0_0_0_1px_hsl(var(--primary))]"
                      : "border-border text-muted-foreground",
                  )}
                >
                  <div className="mx-auto mb-1 h-6 w-5 rounded-full border border-border bg-muted" />
                  {t}
                </div>
              ))}
            </div>
          </Card>
          <Card className="px-3 py-2">
            <p className="text-[10.5px] font-medium">Repeats monthly</p>
            <p className="text-[9.5px] text-muted-foreground">
              Next on Dec 1 · sent automatically
            </p>
          </Card>
        </div>
      </div>
    </MockFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Tasks (kanban)                                                      */
/* ------------------------------------------------------------------ */

const COLUMNS = [
  {
    name: "To do",
    cards: [
      { title: "Clean exhaust hood", who: "DK", due: "Nov 18", auto: true },
      { title: "Order filters", who: "RM", due: "Nov 19", auto: false },
    ],
  },
  {
    name: "In progress",
    cards: [
      {
        title: "Harbor Dental deep clean",
        who: "SL",
        due: "Today",
        auto: true,
      },
    ],
  },
  {
    name: "Done",
    cards: [
      {
        title: "Northside Gym inspection",
        who: "DK",
        due: "Nov 12",
        auto: false,
      },
      { title: "Blue Fern hood service", who: "SL", due: "Nov 10", auto: true },
    ],
  },
];

export function KanbanMock() {
  return (
    <MockFrame active="Tasks" title="Tasks" subtitle="5 tasks">
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {COLUMNS.map(({ name, cards }) => (
          <div key={name} className="rounded-lg bg-muted p-1.5">
            <p className="flex items-center px-1 pb-1.5 text-[10.5px] font-medium">
              {name}
              <span className={cn("ml-auto text-muted-foreground", num)}>
                {cards.length}
              </span>
            </p>
            <div className="flex flex-col gap-1.5">
              {cards.map(({ title, who, due, auto }) => (
                <div
                  key={title}
                  className="rounded-md border border-border bg-card p-2"
                >
                  <p className="text-[10.5px] font-medium">{title}</p>
                  <div className="mt-1.5 flex items-center justify-between text-[9px] text-muted-foreground">
                    <span>{auto ? "From automation" : "Added by hand"}</span>
                    <span className="flex items-center gap-1.5">
                      <span className={num}>{due}</span>
                      <span className="flex h-4 w-4 items-center justify-center rounded bg-foreground text-[7.5px] font-medium text-background">
                        {who}
                      </span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </MockFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Automations                                                         */
/* ------------------------------------------------------------------ */

const RULE = [
  {
    term: "When",
    value: "Estimate is approved",
    detail: "Any customer · any amount",
  },
  { term: "Then", value: "Create a task", detail: "“Service for {customer}”" },
  { term: "Assign to", value: "Dana" },
  { term: "Due", value: "3 days after approval" },
];

export function AutomationMock() {
  return (
    <MockFrame
      active="Settings"
      title="Workflow automations"
      subtitle="Settings / Automations"
    >
      <Card className="mx-auto max-w-md">
        <div className="flex items-center justify-between border-b border-border px-3 py-2">
          <span className="text-[11px] font-semibold">
            Start the job when a client says yes
          </span>
          <span className="flex items-center gap-1.5 text-[9.5px] text-emerald-800">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            On
          </span>
        </div>
        <dl>
          {RULE.map(({ term, value, detail }) => (
            <div
              key={term}
              className="grid grid-cols-[5rem_1fr] gap-2 border-b border-border px-3 py-2 text-[10.5px] last:border-b-0"
            >
              <dt className="text-muted-foreground">{term}</dt>
              <dd>
                {value}
                {detail ? (
                  <span className="block text-[9.5px] text-muted-foreground">
                    {detail}
                  </span>
                ) : null}
              </dd>
            </div>
          ))}
        </dl>
        <p
          className={cn(
            "border-t border-border bg-muted/60 px-3 py-1.5 text-[9.5px] text-muted-foreground",
          )}
        >
          Ran <span className={cn("text-foreground", num)}>38</span> times this
          month
        </p>
      </Card>
    </MockFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Schedule                                                            */
/* ------------------------------------------------------------------ */

const DAYS = ["Mon 16", "Tue 17", "Wed 18", "Thu 19", "Fri 20"];
const VISITS = [
  { day: 0, start: 0, span: 2, title: "Harbor Dental", time: "8:00" },
  { day: 1, start: 1, span: 1, title: "Blue Fern Café", time: "10:30" },
  { day: 2, start: 0, span: 1, title: "Maple Bakery", time: "8:00" },
  { day: 2, start: 2, span: 2, title: "Northside Gym", time: "13:00" },
  { day: 3, start: 1, span: 2, title: "Harbor Dental", time: "10:30" },
  { day: 4, start: 0, span: 1, title: "Maple Bakery", time: "8:00" },
  { day: 4, start: 2, span: 1, title: "Blue Fern Café", time: "13:00" },
];

export function ScheduleMock() {
  return (
    <MockFrame
      active="Schedule"
      title="Schedule"
      subtitle="Week of Nov 16, 2026"
    >
      <Card className="overflow-hidden">
        <div className="grid grid-cols-5 divide-x divide-border">
          {DAYS.map((d, dayIndex) => (
            <div key={d} className="min-w-0">
              <p
                className={cn(
                  "border-b border-border px-1.5 py-1 text-[9.5px] text-muted-foreground",
                  num,
                )}
              >
                {d}
              </p>
              <div className="grid h-40 grid-rows-4 gap-1 p-1">
                {VISITS.filter((v) => v.day === dayIndex).map((v) => (
                  <div
                    key={`${v.title}-${v.start}`}
                    style={{ gridRow: `${v.start + 1} / span ${v.span}` }}
                    className="rounded border-l-2 border-primary bg-accent px-1.5 py-1 text-[9.5px] leading-tight text-accent-foreground"
                  >
                    <span className={cn("block opacity-70", num)}>
                      {v.time}
                    </span>
                    <span className="font-medium">{v.title}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </MockFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Reports                                                             */
/* ------------------------------------------------------------------ */

const BARS = [38, 52, 46, 64, 58, 72, 80, 68, 88, 94, 86, 100];

const RATES = [
  { label: "Estimate win rate", value: "68%", width: "68%" },
  { label: "Collected on time", value: "91%", width: "91%" },
  { label: "Avg. days to paid", value: "6.2", width: "40%" },
];

export function ReportsMock() {
  return (
    <MockFrame active="Reports" title="Reports" subtitle="Last 12 months">
      <div className="grid gap-2.5 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <div className="flex items-center justify-between border-b border-border px-3 py-2 text-[10.5px]">
            <span className="font-semibold">Invoiced vs. collected</span>
            <span className="flex gap-3 text-[9.5px] text-muted-foreground">
              <span className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 bg-primary/30" /> Invoiced
              </span>
              <span className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 bg-primary" /> Collected
              </span>
            </span>
          </div>
          <div className="flex h-36 items-end gap-1.5 border-b border-foreground/25 px-3 pt-3">
            {BARS.map((h, i) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: static sample data
                key={i}
                className="flex h-full flex-1 items-end gap-px"
              >
                <div
                  className="flex-1 rounded-t-[1px] bg-primary/30"
                  style={{ height: `${h}%` }}
                />
                <div
                  className="flex-1 rounded-t-[1px] bg-primary"
                  style={{ height: `${h * 0.86}%` }}
                />
              </div>
            ))}
          </div>
          <div className="h-2" />
        </Card>
        <Card className="self-start">
          {RATES.map(({ label, value, width }) => (
            <div
              key={label}
              className="border-b border-border px-3 py-2.5 last:border-b-0"
            >
              <div className="flex items-baseline justify-between text-[10px]">
                <span className="text-muted-foreground">{label}</span>
                <span className={cn("text-[14px] font-medium", num)}>
                  {value}
                </span>
              </div>
              <div className="mt-1.5 h-1 bg-muted">
                <div className="h-full bg-foreground/70" style={{ width }} />
              </div>
            </div>
          ))}
        </Card>
      </div>
    </MockFrame>
  );
}
