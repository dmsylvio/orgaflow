"use client";

import { useQuery } from "@tanstack/react-query";
import NextLink from "next/link";
import { useTRPC } from "@/trpc/client";

const PAYMENT_ALERT_STATUSES = new Set(["past_due", "unpaid"]);

/** Shown above every panel page while the subscription is past due or unpaid. */
export function PaymentAlert() {
  const trpc = useTRPC();
  const { data } = useQuery(trpc.settings.getSubscriptionStatus.queryOptions());
  if (!data?.status || !PAYMENT_ALERT_STATUSES.has(data.status)) return null;

  const isPastDue = data.status === "past_due";

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-950 md:px-8">
      <p className="flex-1">
        <span className="font-semibold">
          {isPastDue ? "Payment failed." : "Subscription unpaid."}
        </span>{" "}
        Update your payment method to keep access to this workspace.
      </p>
      <NextLink
        href="/app/settings/billing"
        className="shrink-0 font-medium underline underline-offset-2 hover:no-underline"
      >
        Update billing
      </NextLink>
    </div>
  );
}
