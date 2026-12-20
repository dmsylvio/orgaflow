"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText, Plus } from "lucide-react";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useCanViewPrices } from "@/hooks/use-can-view-prices";
import {
  type CurrencyFormat,
  formatCurrencyDisplay,
} from "@/lib/currency-format";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { EstimateActionsDropdown } from "./estimate-actions-dropdown";
import {
  type EstimateStatus,
  EstimateStatusBadge,
  formatEstimateDate,
} from "./estimate-ui";

type EstimateRecord = {
  id: string;
  estimateNumber: string;
  status: EstimateStatus;
  estimateDate: string;
  expiryDate: string | null;
  notes: string | null;
  subTotal: string | null;
  total: string | null;
  tax: string | null;
  createdAt: Date;
  customer: {
    id: string;
    displayName: string;
    email: string | null;
  };
  currency: NonNullable<CurrencyFormat>;
  itemCount: number;
};

type EstimateFilter = "ALL" | "DRAFT" | "SENT";

function EstimateRow({
  estimate,
  canViewPrices,
  isDeleting,
  isConverting,
  isUpdatingStatus,
  onConvertToInvoice,
  onSetStatus,
  onDelete,
}: {
  estimate: EstimateRecord;
  canViewPrices: boolean;
  isDeleting: boolean;
  isConverting: boolean;
  isUpdatingStatus: boolean;
  onConvertToInvoice: () => void;
  onSetStatus: (status: EstimateStatus, successMessage: string) => void;
  onDelete: () => void;
}) {
  return (
    <tr className="border-b border-border last:border-0">
      <td className="py-3 pl-4 pr-2 align-top">
        <div className="min-w-0 space-y-1">
          <NextLink
            href={`/app/estimates/${estimate.id}`}
            className="block truncate text-sm font-semibold text-primary hover:underline"
          >
            {estimate.estimateNumber}
          </NextLink>
          {estimate.notes ? (
            <p className="line-clamp-1 text-xs text-muted-foreground">
              {estimate.notes}
            </p>
          ) : null}
        </div>
      </td>
      <td className="px-2 py-3 align-top">
        <EstimateStatusBadge status={estimate.status} />
      </td>
      <td className="px-2 py-3 align-top">
        <div className="min-w-0 space-y-1">
          <p className="truncate text-sm text-foreground">
            {estimate.customer.displayName}
          </p>
          <p className="text-xs text-muted-foreground">
            {estimate.itemCount} item{estimate.itemCount !== 1 ? "s" : ""}
          </p>
        </div>
      </td>
      <td className="px-2 py-3 align-top text-sm whitespace-nowrap text-foreground">
        {formatEstimateDate(estimate.estimateDate) ?? "Not set"}
      </td>
      <td className="px-2 py-3 align-top text-sm whitespace-nowrap text-foreground">
        {formatEstimateDate(estimate.expiryDate) ?? "No expiry"}
      </td>
      {canViewPrices ? (
        <td className="px-2 py-3 align-top text-sm font-medium whitespace-nowrap text-foreground">
          {formatCurrencyDisplay(estimate.total ?? "", estimate.currency)}
        </td>
      ) : null}
      <td className="py-3 pl-2 pr-4 align-top">
        <div className="flex justify-end">
          <EstimateActionsDropdown
            estimateId={estimate.id}
            estimateNumber={estimate.estimateNumber}
            customerEmail={estimate.customer.email}
            isDeleting={isDeleting}
            isConverting={isConverting}
            isUpdatingStatus={isUpdatingStatus}
            onConvertToInvoice={onConvertToInvoice}
            onSetStatus={onSetStatus}
            onDelete={onDelete}
          />
        </div>
      </td>
    </tr>
  );
}

/** Compact card shown instead of the table on small screens. */
function EstimateCard({
  estimate,
  canViewPrices,
  isDeleting,
  isConverting,
  isUpdatingStatus,
  onConvertToInvoice,
  onSetStatus,
  onDelete,
}: Parameters<typeof EstimateRow>[0]) {
  return (
    <li className="flex items-start gap-3 px-4 py-3.5">
      <NextLink
        href={`/app/estimates/${estimate.id}`}
        className="min-w-0 flex-1 space-y-1.5"
      >
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-sm font-semibold text-foreground">
            {estimate.estimateNumber}
          </p>
          <EstimateStatusBadge status={estimate.status} />
        </div>
        <p className="truncate text-sm text-foreground">
          {estimate.customer.displayName}
        </p>
        <div className="flex items-end justify-between gap-2">
          <p className="text-xs text-muted-foreground">
            {formatEstimateDate(estimate.estimateDate) ?? "Not set"}
            {estimate.expiryDate
              ? ` · Expires ${formatEstimateDate(estimate.expiryDate)}`
              : ""}
          </p>
          {canViewPrices ? (
            <p className="shrink-0 text-sm font-semibold tabular-nums text-foreground">
              {formatCurrencyDisplay(estimate.total ?? "", estimate.currency)}
            </p>
          ) : null}
        </div>
      </NextLink>
      <div className="-mr-2 -mt-1 shrink-0">
        <EstimateActionsDropdown
          estimateId={estimate.id}
          estimateNumber={estimate.estimateNumber}
          customerEmail={estimate.customer.email}
          isDeleting={isDeleting}
          isConverting={isConverting}
          isUpdatingStatus={isUpdatingStatus}
          onConvertToInvoice={onConvertToInvoice}
          onSetStatus={onSetStatus}
          onDelete={onDelete}
        />
      </div>
    </li>
  );
}

export default function EstimatesPage() {
  const trpc = useTRPC();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [activeFilter, setActiveFilter] = useState<EstimateFilter>("ALL");
  const { estimate: canViewPrices } = useCanViewPrices();

  const { data: estimates = [], isPending: estimatesPending } = useQuery(
    trpc.estimates.list.queryOptions(),
  );
  const { data: usage, isPending: usagePending } = useQuery(
    trpc.estimates.getUsage.queryOptions(),
  );
  const { data: meta = null, isPending: metaPending } = useQuery(
    trpc.estimates.getFormMeta.queryOptions(),
  );

  const deleteEstimate = useMutation(
    trpc.estimates.delete.mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries(trpc.estimates.list.queryOptions());
        queryClient.invalidateQueries(trpc.estimates.getUsage.queryOptions());
        queryClient.invalidateQueries(
          trpc.estimates.getFormMeta.queryOptions(),
        );
        toast.success("Estimate deleted.");
      },
      onError: (error) =>
        toast.error("Couldn't delete estimate.", {
          description: error.message,
        }),
    }),
  );

  const setEstimateStatus = useMutation(
    trpc.estimates.setStatus.mutationOptions({
      onSuccess: (_result, variables) => {
        queryClient.invalidateQueries(trpc.estimates.list.queryOptions());
        queryClient.invalidateQueries(
          trpc.estimates.getById.queryOptions({ id: variables.id }),
        );
      },
      onError: (error) =>
        toast.error("Couldn't update estimate.", {
          description: error.message,
        }),
    }),
  );

  const convertToInvoice = useMutation(
    trpc.invoices.createFromEstimate.mutationOptions({
      onSuccess: (created) => {
        queryClient.invalidateQueries(trpc.invoices.list.queryOptions());
        queryClient.invalidateQueries(trpc.invoices.getUsage.queryOptions());
        queryClient.invalidateQueries(trpc.invoices.getFormMeta.queryOptions());
        queryClient.invalidateQueries(
          trpc.invoices.getById.queryOptions({ id: created.id }),
        );

        toast.success("Invoice created.", {
          description: `${created.invoiceNumber} created from estimate.`,
        });

        router.push(`/app/invoices/${created.id}`);
      },
      onError: (error) =>
        toast.error("Couldn't convert estimate to invoice.", {
          description: error.message,
        }),
    }),
  );

  if (estimatesPending || usagePending || metaPending) {
    return (
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center">
        <Spinner className="size-5 text-primary" label="Loading" />
      </div>
    );
  }

  const totalEstimateValue = canViewPrices
    ? estimates.reduce((sum, estimate) => sum + Number(estimate.total ?? 0), 0)
    : null;
  const draftCount = estimates.filter(
    (estimate) => estimate.status === "DRAFT",
  ).length;
  const sentCount = estimates.filter(
    (estimate) => estimate.status === "SENT",
  ).length;
  const canCreate = usage?.canCreate ?? true;
  const hasDependencies = Boolean(meta?.defaultCurrency);
  const filteredEstimates = (() => {
    if (activeFilter === "DRAFT") {
      return estimates.filter((estimate) => estimate.status === "DRAFT");
    }

    if (activeFilter === "SENT") {
      return estimates.filter((estimate) => estimate.status === "SENT");
    }

    return estimates;
  })();
  const filterTabs: Array<{
    value: EstimateFilter;
    label: string;
    count: number;
  }> = [
    { value: "ALL", label: "All", count: estimates.length },
    { value: "DRAFT", label: "Draft", count: draftCount },
    { value: "SENT", label: "Sent", count: sentCount },
  ];

  return (
    <>
      <PageHeader
        title="Estimates"
        description="Create and track client-facing estimates using your customer and item catalogs."
      />
      <div className="space-y-8">
        <div className="flex flex-col-reverse gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="app-card px-4 py-3">
              <p className="text-xs uppercase tracking-wide text-muted-foreground/70">
                Total estimates
              </p>
              <p className="mt-1 text-2xl font-semibold text-foreground">
                {usage?.total ?? estimates.length}
              </p>
            </div>
            <div className="app-card px-4 py-3">
              <p className="text-xs uppercase tracking-wide text-muted-foreground/70">
                Draft
              </p>
              <p className="mt-1 text-2xl font-semibold text-foreground">
                {draftCount}
              </p>
            </div>
            {canViewPrices ? (
              <div className="app-card col-span-2 px-4 py-3 sm:col-span-1">
                <p className="text-xs uppercase tracking-wide text-muted-foreground/70">
                  Pipeline value
                </p>
                <p className="mt-1 text-2xl font-semibold text-foreground">
                  {formatCurrencyDisplay(
                    (totalEstimateValue ?? 0).toFixed(3),
                    meta?.defaultCurrency ?? null,
                  )}
                </p>
              </div>
            ) : null}
          </div>

          {canCreate && hasDependencies ? (
            <Button type="button" asChild className="w-full sm:w-auto">
              <NextLink href="/app/estimates/create">
                <Plus className="h-4 w-4" />
                New Estimate
              </NextLink>
            </Button>
          ) : (
            <Button type="button" disabled className="w-full sm:w-auto">
              <Plus className="h-4 w-4" />
              New Estimate
            </Button>
          )}
        </div>

        {!canCreate ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            You reached the estimate limit for your current plan.
            {usage?.limit
              ? ` Starter allows up to ${usage.limit} estimates.`
              : null}
          </div>
        ) : null}

        {!meta?.defaultCurrency ? (
          <div className="rounded-2xl border border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
            Set a default currency in Settings before creating estimates.
          </div>
        ) : null}

        {estimates.length > 0 ? (
          <div
            role="tablist"
            aria-label="Estimate status filters"
            className="flex w-full gap-2 overflow-x-auto rounded-2xl border border-border bg-muted/20 p-2 [scrollbar-width:none] sm:flex-wrap [&::-webkit-scrollbar]:hidden"
          >
            {filterTabs.map((tab) => (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={activeFilter === tab.value}
                onClick={() => setActiveFilter(tab.value)}
                className={cn(
                  "inline-flex min-w-fit shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors",
                  activeFilter === tab.value
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-card/60 hover:text-foreground",
                )}
              >
                <span>{tab.label}</span>
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        ) : null}

        {estimates.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-muted/20 p-12 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-muted">
              <FileText className="h-5 w-5 text-muted-foreground/60" />
            </div>
            <p className="text-sm font-medium text-foreground">
              No estimates yet
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Create your first estimate to start sharing pricing with clients.
            </p>
          </div>
        ) : filteredEstimates.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-muted/20 p-12 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-muted">
              <FileText className="h-5 w-5 text-muted-foreground/60" />
            </div>
            <p className="text-sm font-medium text-foreground">
              No {activeFilter.toLowerCase()} estimates
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Try another filter or create a new estimate.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden app-card">
            <ul className="divide-y divide-border md:hidden">
              {filteredEstimates.map((estimate) => (
                <EstimateCard
                  key={estimate.id}
                  estimate={estimate}
                  canViewPrices={canViewPrices}
                  isDeleting={
                    deleteEstimate.isPending &&
                    deleteEstimate.variables?.id === estimate.id
                  }
                  isConverting={
                    convertToInvoice.isPending &&
                    convertToInvoice.variables?.estimateId === estimate.id
                  }
                  isUpdatingStatus={
                    setEstimateStatus.isPending &&
                    setEstimateStatus.variables?.id === estimate.id
                  }
                  onConvertToInvoice={() =>
                    convertToInvoice.mutate({ estimateId: estimate.id })
                  }
                  onSetStatus={(status, successMessage) =>
                    setEstimateStatus.mutate(
                      { id: estimate.id, status },
                      {
                        onSuccess: () => toast.success(successMessage),
                      },
                    )
                  }
                  onDelete={() => deleteEstimate.mutate({ id: estimate.id })}
                />
              ))}
            </ul>
            <table className="hidden w-full table-fixed md:table">
              <thead>
                <tr className="border-b border-border">
                  <th className="w-[18%] py-3 pl-4 pr-2 text-left app-th">
                    Estimate
                  </th>
                  <th className="w-[12%] px-2 py-3 text-left app-th">Status</th>
                  <th className="w-[22%] px-2 py-3 text-left app-th">
                    Customer
                  </th>
                  <th className="w-[14%] px-2 py-3 text-left app-th">
                    Estimate date
                  </th>
                  <th className="w-[14%] px-2 py-3 text-left app-th">Expiry</th>
                  {canViewPrices ? (
                    <th className="w-[12%] px-2 py-3 text-left app-th">
                      Total
                    </th>
                  ) : null}
                  <th className="w-16 py-3 pl-2 pr-4 text-right app-th">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredEstimates.map((estimate) => (
                  <EstimateRow
                    key={estimate.id}
                    estimate={estimate}
                    canViewPrices={canViewPrices}
                    isDeleting={
                      deleteEstimate.isPending &&
                      deleteEstimate.variables?.id === estimate.id
                    }
                    isConverting={
                      convertToInvoice.isPending &&
                      convertToInvoice.variables?.estimateId === estimate.id
                    }
                    isUpdatingStatus={
                      setEstimateStatus.isPending &&
                      setEstimateStatus.variables?.id === estimate.id
                    }
                    onConvertToInvoice={() =>
                      convertToInvoice.mutate({ estimateId: estimate.id })
                    }
                    onSetStatus={(status, successMessage) =>
                      setEstimateStatus.mutate(
                        { id: estimate.id, status },
                        {
                          onSuccess: () => toast.success(successMessage),
                        },
                      )
                    }
                    onDelete={() => deleteEstimate.mutate({ id: estimate.id })}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
