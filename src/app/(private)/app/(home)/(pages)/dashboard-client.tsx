"use client";

import { useQuery } from "@tanstack/react-query";
import {
  CircleDollarSign,
  FileText,
  type LucideIcon,
  Plus,
  Receipt,
  Users,
} from "lucide-react";
import NextLink from "next/link";
import type { ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeader } from "@/components/app/page-header";
import { StatusPill, type StatusTone } from "@/components/app/status-pill";
import { Button } from "@/components/ui/button";
import { useCanViewPrices } from "@/hooks/use-can-view-prices";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";

// ---------------------------------------------------------------------------
// Formatting
// ---------------------------------------------------------------------------

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const plain = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatAxis(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}k`;
  return String(value);
}

/** Document totals arrive as numeric strings without their currency. */
function formatAmount(value: string | null): string | null {
  if (value === null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? plain.format(n) : null;
}

function formatShortDate(value: string | Date): string {
  const date =
    typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? new Date(`${value}T00:00:00`)
      : new Date(value);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function timeAgo(date: Date): string {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d`;
  return formatShortDate(date);
}

// ---------------------------------------------------------------------------
// Statuses
// ---------------------------------------------------------------------------

type StatusMap = Record<string, { label: string; tone: StatusTone }>;

const ESTIMATE_STATUS: StatusMap = {
  SENT: { label: "Sent", tone: "blue" },
  VIEWED: { label: "Viewed", tone: "violet" },
  APPROVED: { label: "Approved", tone: "emerald" },
  REJECTED: { label: "Rejected", tone: "rose" },
  EXPIRED: { label: "Expired", tone: "zinc" },
};

const INVOICE_STATUS: StatusMap = {
  SENT: { label: "Sent", tone: "blue" },
  VIEWED: { label: "Viewed", tone: "violet" },
  OVERDUE: { label: "Overdue", tone: "rose" },
  PARTIALLY_PAID: { label: "Partly paid", tone: "amber" },
  PAID: { label: "Paid", tone: "emerald" },
};

function StatusTag({ map, status }: { map: StatusMap; status: string }) {
  const cfg = map[status] ?? { label: status, tone: "slate" as const };
  return <StatusPill tone={cfg.tone}>{cfg.label}</StatusPill>;
}

const ACTIVITY_VERB: Record<string, Record<string, string>> = {
  estimate: {
    SENT: "sent",
    VIEWED: "opened by client",
    APPROVED: "approved",
    REJECTED: "declined",
    EXPIRED: "expired",
  },
  invoice: {
    SENT: "sent",
    VIEWED: "opened by client",
    PAID: "paid",
    OVERDUE: "overdue",
    PARTIALLY_PAID: "partly paid",
  },
};

const ACTIVITY_MARK: Record<string, string> = {
  APPROVED: "bg-emerald-500",
  PAID: "bg-emerald-500",
  payment: "bg-emerald-500",
  REJECTED: "bg-rose-500",
  OVERDUE: "bg-rose-500",
  PARTIALLY_PAID: "bg-amber-500",
};

// ---------------------------------------------------------------------------
// Building blocks
// ---------------------------------------------------------------------------

function Section({
  title,
  meta,
  href,
  children,
  className,
}: {
  title: string;
  meta?: ReactNode;
  href?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("app-card flex min-w-0 flex-col", className)}>
      <header className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
        <h2 className="text-[0.9375rem] font-semibold text-foreground">
          {title}
        </h2>
        <div className="flex items-baseline gap-3 text-xs text-muted-foreground">
          {meta}
          {href ? (
            <NextLink
              href={href}
              className="font-medium text-primary hover:text-primary/80"
            >
              View all
            </NextLink>
          ) : null}
        </div>
      </header>
      {children}
    </section>
  );
}

function RowsSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="divide-y divide-border">
      {Array.from({ length: rows }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton
        <div key={i} className="flex items-center gap-4 px-5 py-3.5">
          <div className="app-shimmer h-3 w-16 rounded-md" />
          <div className="app-shimmer h-3 flex-1 rounded-md" />
          <div className="app-shimmer h-3 w-14 rounded-md" />
        </div>
      ))}
    </div>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return (
    <p className="px-5 py-10 text-center text-sm text-muted-foreground">
      {children}
    </p>
  );
}

type ChartTooltipProps = {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
};

function ChartTooltip({ active, payload, label }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-pop">
      <span className="text-muted-foreground">{label}</span>{" "}
      <span className="app-num font-medium text-foreground">
        {usd.format(payload[0].value)}
      </span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function DashboardClient({ orgName }: { orgName: string | null }) {
  const trpc = useTRPC();
  const { dashboard: canViewPrices } = useCanViewPrices();

  const stats = useQuery(trpc.dashboard.getStats.queryOptions());
  const revenue = useQuery(trpc.dashboard.getMonthlyRevenue.queryOptions());
  const pendingEst = useQuery(
    trpc.dashboard.getPendingEstimates.queryOptions(),
  );
  const pendingInv = useQuery(trpc.dashboard.getPendingInvoices.queryOptions());
  const activity = useQuery(trpc.dashboard.getRecentActivity.queryOptions());

  const revenueData = revenue.data ?? [];
  const revenueTotal = revenueData.reduce(
    (sum, point) => sum + (point.revenue ?? 0),
    0,
  );
  const lastIndex = revenueData.length - 1;

  const figures: {
    label: string;
    value?: string;
    href: string;
    Icon: LucideIcon;
    tint: string;
  }[] = [
    {
      label: "Open invoices",
      value: stats.data?.openInvoices?.toLocaleString("en-US"),
      href: "/app/invoices",
      Icon: Receipt,
      tint: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Estimates out",
      value: stats.data?.openEstimates?.toLocaleString("en-US"),
      href: "/app/estimates",
      Icon: FileText,
      tint: "bg-sky-50 text-sky-600",
    },
    {
      label: "Customers",
      value: stats.data?.customers?.toLocaleString("en-US"),
      href: "/app/customers",
      Icon: Users,
      tint: "bg-amber-50 text-amber-600",
    },
    ...(canViewPrices
      ? [
          {
            label: "Collected this month",
            value:
              stats.data !== undefined
                ? usd.format(stats.data.revenueThisMonth ?? 0)
                : undefined,
            href: "/app/payments",
            Icon: CircleDollarSign,
            tint: "bg-emerald-50 text-emerald-600",
          },
        ]
      : []),
  ];

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="w-full min-w-0">
      <PageHeader
        title={greeting}
        description={orgName ? `${orgName} · ${today}` : today}
        actions={
          <>
            <Button asChild variant="outline" className="gap-1.5">
              <NextLink href="/app/estimates/create">
                <Plus />
                Estimate
              </NextLink>
            </Button>
            <Button asChild className="gap-1.5">
              <NextLink href="/app/invoices/create">
                <Plus />
                Invoice
              </NextLink>
            </Button>
          </>
        }
      />

      {/* ── Figures ──────────────────────────────────────────── */}
      <div
        className={cn(
          "grid grid-cols-1 gap-4 sm:grid-cols-2",
          figures.length === 4 ? "xl:grid-cols-4" : "xl:grid-cols-3",
        )}
      >
        {figures.map(({ label, value, href, Icon, tint }) => (
          <NextLink
            key={label}
            href={href}
            className="app-card group flex items-center gap-4 p-5 transition-shadow hover:shadow-card-hover"
          >
            <span
              className={cn(
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
                tint,
              )}
            >
              <Icon aria-hidden className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm text-muted-foreground">
                {label}
              </span>
              {value === undefined ? (
                <span className="app-shimmer mt-1.5 block h-7 w-16 rounded-lg" />
              ) : (
                <span className="app-num mt-0.5 block text-2xl font-semibold text-foreground">
                  {value}
                </span>
              )}
            </span>
          </NextLink>
        ))}
      </div>

      {/* ── Invoices + estimates ─────────────────────────────── */}
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Section title="Unpaid invoices" href="/app/invoices">
          {pendingInv.isPending ? (
            <RowsSkeleton />
          ) : !pendingInv.data?.length ? (
            <Empty>Nothing outstanding. Every sent invoice is paid.</Empty>
          ) : (
            <table className="w-full text-sm">
              <thead className="sr-only">
                <tr>
                  <th>Number</th>
                  <th>Customer</th>
                  <th>Due</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {pendingInv.data.map((i) => {
                  const amount = formatAmount(i.total);
                  return (
                    <tr
                      key={i.id}
                      className="group transition-colors hover:bg-muted/40"
                    >
                      <td className="w-0 whitespace-nowrap py-3 pl-5 pr-3">
                        <NextLink
                          href={`/app/invoices/${i.id}`}
                          className="app-num text-xs font-medium text-muted-foreground group-hover:text-primary"
                        >
                          {i.invoiceNumber}
                        </NextLink>
                      </td>
                      <td className="max-w-0 py-3 pr-3">
                        <NextLink
                          href={`/app/invoices/${i.id}`}
                          className="block truncate font-medium text-foreground hover:text-primary"
                        >
                          {i.customerName}
                        </NextLink>
                      </td>
                      <td
                        className={cn(
                          "hidden w-0 whitespace-nowrap py-3 pr-3 text-xs sm:table-cell",
                          i.status === "OVERDUE"
                            ? "text-red-700"
                            : "text-muted-foreground",
                        )}
                      >
                        {i.dueDate ? `Due ${formatShortDate(i.dueDate)}` : ""}
                      </td>
                      <td className="app-num w-0 whitespace-nowrap py-3 pr-3 text-right">
                        {amount}
                      </td>
                      <td className="w-0 whitespace-nowrap py-3 pr-5 text-right">
                        <StatusTag map={INVOICE_STATUS} status={i.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </Section>

        <Section title="Estimates awaiting a reply" href="/app/estimates">
          {pendingEst.isPending ? (
            <RowsSkeleton />
          ) : !pendingEst.data?.length ? (
            <Empty>No estimates waiting on a client.</Empty>
          ) : (
            <table className="w-full text-sm">
              <thead className="sr-only">
                <tr>
                  <th>Number</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {pendingEst.data.map((e) => {
                  const amount = formatAmount(e.total);
                  return (
                    <tr
                      key={e.id}
                      className="group transition-colors hover:bg-muted/40"
                    >
                      <td className="w-0 whitespace-nowrap py-3 pl-5 pr-3">
                        <NextLink
                          href={`/app/estimates/${e.id}`}
                          className="app-num text-xs font-medium text-muted-foreground group-hover:text-primary"
                        >
                          {e.estimateNumber}
                        </NextLink>
                      </td>
                      <td className="max-w-0 py-3 pr-3">
                        <NextLink
                          href={`/app/estimates/${e.id}`}
                          className="block truncate font-medium text-foreground hover:text-primary"
                        >
                          {e.customerName}
                        </NextLink>
                      </td>
                      <td className="hidden w-0 whitespace-nowrap py-3 pr-3 text-xs text-muted-foreground sm:table-cell">
                        {e.estimateDate ? formatShortDate(e.estimateDate) : ""}
                      </td>
                      <td className="app-num w-0 whitespace-nowrap py-3 pr-3 text-right">
                        {amount}
                      </td>
                      <td className="w-0 whitespace-nowrap py-3 pr-5 text-right">
                        <StatusTag map={ESTIMATE_STATUS} status={e.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </Section>
      </div>

      {/* ── Collections + activity ───────────────────────────── */}
      <div
        className={cn(
          "mt-6 grid gap-6",
          canViewPrices && "xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]",
        )}
      >
        {canViewPrices ? (
          <Section
            title="Payments received"
            meta={
              <span>
                12 months{" "}
                <span className="app-num ml-1 text-sm font-medium text-foreground">
                  {revenue.isPending ? "…" : usd.format(revenueTotal)}
                </span>
              </span>
            }
          >
            <div className="px-3 pb-3 pt-5">
              {revenue.isPending ? (
                <div className="app-shimmer mx-2 h-[240px] rounded-lg" />
              ) : (
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart
                    data={revenueData}
                    margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
                    barCategoryGap="22%"
                  >
                    <CartesianGrid
                      stroke="hsl(var(--border))"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      tick={{
                        fontSize: 11,
                        fill: "hsl(var(--muted-foreground))",
                      }}
                      axisLine={{ stroke: "hsl(var(--border))" }}
                      tickLine={false}
                      interval="preserveStartEnd"
                      dy={4}
                    />
                    <YAxis
                      width={40}
                      tick={{
                        fontSize: 11,
                        fill: "hsl(var(--muted-foreground))",
                      }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={formatAxis}
                    />
                    <Tooltip
                      content={<ChartTooltip />}
                      cursor={{ fill: "hsl(var(--muted))" }}
                    />
                    <Bar dataKey="revenue" radius={[6, 6, 0, 0]}>
                      {revenueData.map((point, index) => (
                        <Cell
                          key={point.month}
                          fill={
                            index === lastIndex
                              ? "hsl(var(--primary))"
                              : "hsl(var(--primary) / 0.18)"
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </Section>
        ) : null}

        <Section title="Latest activity">
          {activity.isPending ? (
            <RowsSkeleton rows={6} />
          ) : !activity.data?.length ? (
            <Empty>
              Activity shows up here once you send an estimate or invoice.
            </Empty>
          ) : (
            <ol className="divide-y divide-border">
              {activity.data.map((item) => {
                const mark =
                  ACTIVITY_MARK[
                    item.type === "payment" ? "payment" : (item.status ?? "")
                  ] ?? "bg-slate-400";
                return (
                  <li key={item.id}>
                    <NextLink
                      href={item.href}
                      className="flex items-center gap-3 px-5 py-3 text-sm transition-colors hover:bg-muted/40"
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "h-2 w-2 shrink-0 rounded-full ring-4 ring-muted",
                          mark,
                        )}
                      />
                      <span className="min-w-0 flex-1 truncate">
                        {item.type === "payment" ? (
                          <>
                            <span className="text-foreground">
                              Payment received
                            </span>
                            <span className="text-muted-foreground">
                              {" "}
                              from {item.description}
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="app-num text-xs text-foreground">
                              {item.label}
                            </span>
                            <span className="text-foreground">
                              {" "}
                              {ACTIVITY_VERB[item.type]?.[item.status ?? ""] ??
                                "updated"}
                            </span>
                            <span className="text-muted-foreground">
                              {" "}
                              · {item.description}
                            </span>
                          </>
                        )}
                      </span>
                      <time
                        dateTime={new Date(item.date).toISOString()}
                        className="app-num shrink-0 text-xs text-muted-foreground"
                      >
                        {timeAgo(item.date)}
                      </time>
                    </NextLink>
                  </li>
                );
              })}
            </ol>
          )}
        </Section>
      </div>
    </div>
  );
}
