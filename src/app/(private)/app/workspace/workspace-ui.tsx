import { ArrowRight, Check, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ANNUAL_DISCOUNT_PERCENT,
  formatWorkspacePlanPrice,
  isWorkspaceAccessible,
} from "@/lib/subscription-plans";
import { cn } from "@/lib/utils";
import type {
  WorkspaceBillingInterval,
  WorkspacePlan,
} from "@/schemas/workspace";

// ---------------------------------------------------------------------------
// Plans
// ---------------------------------------------------------------------------

interface WorkspacePlanOption {
  id: WorkspacePlan;
  title: string;
  priceMonthly: string;
  priceAnnual: string;
  summary: string;
  includes: readonly string[];
  excludes?: readonly string[];
}

const WORKSPACE_PLAN_OPTIONS: readonly WorkspacePlanOption[] = [
  {
    id: "starter",
    title: "Starter",
    priceMonthly: "Free",
    priceAnnual: "Free",
    summary: "Customers, items, estimates and invoices for a solo operator.",
    includes: [
      "200 invoices and 200 estimates",
      "50 customers and 50 items",
      "2 users",
      "Manual payment recording",
      "PDF export",
    ],
    excludes: [
      "Online card payments",
      "Tasks and automations",
      "Attachments",
      "Your branding on documents",
    ],
  },
  {
    id: "growth",
    title: "Growth",
    priceMonthly: formatWorkspacePlanPrice("growth", "monthly"),
    priceAnnual: formatWorkspacePlanPrice("growth", "annual"),
    summary: "No document limits, your branding, and room for a small team.",
    includes: [
      "Unlimited invoices, estimates, customers and items",
      "5 users",
      "1 GB of attachments",
      "Task board and activity timeline",
      "Public invoice links and estimate approval",
      "Your branding on documents",
    ],
    excludes: ["Online card payments"],
  },
  {
    id: "scale",
    title: "Scale",
    priceMonthly: formatWorkspacePlanPrice("scale", "monthly"),
    priceAnnual: formatWorkspacePlanPrice("scale", "annual"),
    summary: "Card payments, automations and tasks for daily operations.",
    includes: [
      "Everything in Growth",
      "10 users",
      "10 GB of attachments",
      "Online card payments (Stripe)",
      "Workflow automations and automatic tasks",
      "Advanced reports",
      "Priority support",
    ],
  },
];

export function planLabel(plan: WorkspacePlan): string {
  if (plan === "starter") return "Starter";
  if (plan === "growth") return "Growth";
  return "Scale";
}

export function planPrice(
  plan: WorkspacePlan,
  interval: WorkspaceBillingInterval,
): { price: string; suffix: string } {
  const option = WORKSPACE_PLAN_OPTIONS.find((o) => o.id === plan);
  if (!option || plan === "starter") return { price: "Free", suffix: "" };
  return interval === "monthly"
    ? { price: option.priceMonthly, suffix: "/mo" }
    : { price: option.priceAnnual, suffix: "/yr" };
}

export function formatSubscriptionStatusLabel(status: string): string | null {
  if (status === "active") return null;
  const labels: Record<string, string> = {
    incomplete: "Activation pending",
    incomplete_expired: "Trial expired",
    trialing: "Trial",
    past_due: "Payment past due",
    canceled: "Canceled",
    unpaid: "Unpaid",
    paused: "Paused",
  };
  return labels[status] ?? `Subscription: ${status}`;
}

// ---------------------------------------------------------------------------
// Organization list
// ---------------------------------------------------------------------------

export interface OrgMemberRow {
  id: string;
  name: string;
  slug: string;
  isOwner: boolean;
  plan: WorkspacePlan;
  subscriptionStatus: string;
}

interface OrgListProps {
  organizations: OrgMemberRow[];
  pendingId: string | null;
  onOpen: (organizationId: string) => void;
  onResumeBilling: (organizationId: string) => void;
  isBusy: boolean;
}

export function OrgList({
  organizations,
  pendingId,
  onOpen,
  onResumeBilling,
  isBusy,
}: OrgListProps) {
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card shadow-card">
      {organizations.map((org) => {
        const canOpen = isWorkspaceAccessible(org.subscriptionStatus);
        const statusLabel = formatSubscriptionStatusLabel(
          org.subscriptionStatus,
        );
        const pending = pendingId === org.id;
        const initial = org.name.trim()[0]?.toUpperCase() ?? "?";

        const body = (
          <>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-base font-semibold text-primary-foreground">
              {initial}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[0.9375rem] font-semibold text-foreground">
                {org.name}
              </span>
              <span className="block truncate text-xs text-muted-foreground">
                {planLabel(org.plan)}
                {org.isOwner ? " · Owner" : " · Member"}
                {statusLabel ? (
                  <span className="text-amber-700"> · {statusLabel}</span>
                ) : null}
              </span>
            </span>
          </>
        );

        if (canOpen) {
          return (
            <li key={org.id}>
              <button
                type="button"
                onClick={() => onOpen(org.id)}
                disabled={isBusy}
                aria-label={`Open ${org.name}`}
                className="group flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-accent/50 focus-visible:bg-accent/50 focus-visible:outline-none disabled:cursor-wait"
              >
                {body}
                <span className="flex shrink-0 items-center gap-1.5 text-sm font-medium text-muted-foreground group-hover:text-primary">
                  {pending ? "Opening…" : "Open"}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>
            </li>
          );
        }

        return (
          <li key={org.id} className="flex items-center gap-4 px-5 py-4">
            {body}
            {org.isOwner ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-8"
                onClick={() => onResumeBilling(org.id)}
                loading={pending}
                disabled={isBusy}
              >
                Finish billing
              </Button>
            ) : (
              <span className="max-w-[10rem] text-right text-xs text-muted-foreground">
                The owner needs to finish billing
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

// ---------------------------------------------------------------------------
// Plan picker
// ---------------------------------------------------------------------------

interface PlanPickerProps {
  billingInterval: WorkspaceBillingInterval;
  onBillingIntervalChange: (interval: WorkspaceBillingInterval) => void;
  selectedPlan: WorkspacePlan | null;
  onSelectPlan: (plan: WorkspacePlan) => void;
}

export function PlanPicker({
  billingInterval,
  onBillingIntervalChange,
  selectedPlan,
  onSelectPlan,
}: PlanPickerProps) {
  return (
    <div>
      <fieldset className="mb-6 flex items-center gap-3">
        <legend className="sr-only">Billing cycle</legend>
        <div className="inline-flex rounded-lg bg-muted p-1">
          {(["monthly", "annual"] as const).map((interval) => (
            <label
              key={interval}
              className={cn(
                "cursor-pointer rounded-md px-4 py-1.5 text-sm font-medium transition-all has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                billingInterval === interval
                  ? "bg-card text-foreground shadow-card"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <input
                type="radio"
                name="billing-interval"
                value={interval}
                checked={billingInterval === interval}
                onChange={() => onBillingIntervalChange(interval)}
                className="sr-only"
              />
              {interval === "monthly" ? "Monthly" : "Yearly"}
            </label>
          ))}
        </div>
        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
          Yearly saves {ANNUAL_DISCOUNT_PERCENT}%
        </span>
      </fieldset>

      <fieldset>
        <legend className="sr-only">Plan</legend>
        <div className="grid gap-4 md:grid-cols-3">
          {WORKSPACE_PLAN_OPTIONS.map((option) => {
            const selected = selectedPlan === option.id;
            const { price, suffix } = planPrice(option.id, billingInterval);
            return (
              <label
                key={option.id}
                className={cn(
                  "flex cursor-pointer flex-col rounded-xl border bg-card p-5 shadow-card transition-all has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                  selected
                    ? "border-primary ring-4 ring-primary/10"
                    : "border-border hover:border-primary/40 hover:shadow-card-hover",
                )}
              >
                <input
                  type="radio"
                  name="plan"
                  value={option.id}
                  checked={selected}
                  onChange={() => onSelectPlan(option.id)}
                  className="sr-only"
                />
                <span className="flex items-center justify-between gap-2">
                  <span className="text-base font-semibold text-foreground">
                    {option.title}
                  </span>
                  <span
                    aria-hidden
                    className={cn(
                      "flex h-5 w-5 items-center justify-center rounded-full border-2",
                      selected
                        ? "border-primary bg-primary"
                        : "border-input bg-card",
                    )}
                  >
                    {selected ? (
                      <span className="h-2 w-2 rounded-full bg-primary-foreground" />
                    ) : null}
                  </span>
                </span>
                <span className="mt-3 flex items-baseline gap-1">
                  <span className="app-num text-3xl font-semibold text-foreground">
                    {price}
                  </span>
                  {suffix ? (
                    <span className="text-sm text-muted-foreground">
                      {suffix}
                    </span>
                  ) : null}
                </span>
                <span className="mt-1 text-sm text-muted-foreground">
                  {option.summary}
                </span>

                <ul className="mt-5 space-y-2 border-t border-border pt-5 text-sm">
                  {option.includes.map((line) => (
                    <li key={line} className="flex gap-2.5 text-foreground">
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
                        <Check
                          aria-hidden
                          strokeWidth={3}
                          className="h-2.5 w-2.5"
                        />
                      </span>
                      {line}
                    </li>
                  ))}
                  {option.excludes?.map((line) => (
                    <li
                      key={line}
                      className="flex gap-2.5 text-muted-foreground"
                    >
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-muted">
                        <Minus
                          aria-hidden
                          strokeWidth={3}
                          className="h-2.5 w-2.5"
                        />
                      </span>
                      <span>
                        <span className="sr-only">Not included: </span>
                        {line}
                      </span>
                    </li>
                  ))}
                </ul>
              </label>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
