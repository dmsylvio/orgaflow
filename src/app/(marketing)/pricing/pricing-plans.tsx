"use client";

import { Check, X } from "lucide-react";
import NextLink from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  ANNUAL_DISCOUNT_PERCENT,
  formatUsdPrice,
  getWorkspacePlanPrice,
  PLAN_TRIAL_DAYS,
} from "@/lib/subscription-plans";
import type { WorkspaceBillingInterval } from "@/schemas/workspace";

export function PricingPlans() {
  const [billingInterval, setBillingInterval] =
    useState<WorkspaceBillingInterval>("monthly");
  const isAnnual = billingInterval === "annual";

  return (
    <>
      <fieldset className="flex flex-wrap items-center justify-center gap-3">
        <legend className="sr-only">Billing cycle</legend>
        <div className="inline-flex rounded-xl border border-border bg-card p-1 shadow-card">
          {(["monthly", "annual"] as const).map((interval) => (
            <label
              key={interval}
              className={`cursor-pointer rounded-lg px-5 py-2 text-sm font-medium transition-all has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring ${
                billingInterval === interval
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <input
                type="radio"
                name="pricing-interval"
                value={interval}
                checked={billingInterval === interval}
                onChange={() => setBillingInterval(interval)}
                className="sr-only"
              />
              {interval === "monthly" ? "Monthly" : "Annual"}
            </label>
          ))}
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          Annual saves {ANNUAL_DISCOUNT_PERCENT}%
        </span>
      </fieldset>

      <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
        {PLANS.map(
          ({
            name,
            plan,
            description,
            cta,
            ctaHref,
            popular,
            features,
            missing,
          }) => {
            const isPaid = plan !== null;
            const annualTotal = isPaid
              ? getWorkspacePlanPrice(plan, "annual")
              : 0;
            const displayPrice = !isPaid
              ? "Free"
              : isAnnual
                ? formatUsdPrice(annualTotal)
                : formatUsdPrice(getWorkspacePlanPrice(plan, "monthly"));

            return (
              <div
                key={name}
                className={`relative flex flex-col rounded-2xl border bg-card p-7 ${
                  popular
                    ? "border-primary shadow-primary ring-4 ring-primary/10"
                    : "border-border shadow-card"
                }`}
              >
                {popular ? (
                  <span className="absolute -top-3 left-7 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                    Recommended
                  </span>
                ) : null}
                <h3 className="text-lg font-semibold text-foreground">
                  {name}
                </h3>
                <p className="mt-1 min-h-[2.5rem] text-sm text-muted-foreground">
                  {description}
                </p>

                <div className="mt-6 flex items-baseline gap-1.5">
                  <span className="text-4xl font-semibold tracking-tight text-foreground">
                    {displayPrice}
                  </span>
                  {isPaid ? (
                    <span className="text-muted-foreground">
                      {isAnnual ? "/yr" : "/mo"}
                    </span>
                  ) : null}
                </div>
                <p className="mt-2 min-h-[2.5rem] text-xs leading-relaxed text-muted-foreground">
                  {!isPaid
                    ? "No card required. Upgrade when you need more capacity."
                    : isAnnual
                      ? `Billed annually (${formatUsdPrice(annualTotal / 12)}/mo). Includes a ${PLAN_TRIAL_DAYS}-day free trial and saves ${ANNUAL_DISCOUNT_PERCENT}%.`
                      : `Billed monthly. Includes a ${PLAN_TRIAL_DAYS}-day free trial.`}
                </p>

                <Button
                  asChild
                  className="mt-6"
                  variant={popular ? "default" : "outline"}
                >
                  <NextLink href={ctaHref}>{cta}</NextLink>
                </Button>

                <ul className="mt-8 flex flex-1 flex-col gap-3 border-t border-border pt-6 text-sm">
                  {features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <span className="mt-px flex h-[1.125rem] w-[1.125rem] shrink-0 items-center justify-center rounded-full bg-accent text-primary">
                        <Check
                          aria-hidden
                          className="h-3 w-3"
                          strokeWidth={3}
                        />
                      </span>
                      <span className="text-foreground">{f}</span>
                    </li>
                  ))}
                  {missing.map((f) => (
                    <li
                      key={f}
                      className="flex items-start gap-2.5 text-muted-foreground"
                    >
                      <span className="mt-px flex h-[1.125rem] w-[1.125rem] shrink-0 items-center justify-center rounded-full bg-muted">
                        <X aria-hidden className="h-3 w-3" strokeWidth={3} />
                      </span>
                      <span>
                        <span className="sr-only">Not included: </span>
                        {f}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          },
        )}
      </div>

      <div className="mt-8 rounded-xl border border-border bg-muted/50 p-5 text-center text-sm text-muted-foreground">
        <p>
          Online card payments through Stripe are in development for the Scale
          plan.
        </p>
        <p className="mt-1">
          Need more than 10 team members?{" "}
          <NextLink
            href="/contact"
            className="font-medium text-primary hover:text-primary/80"
          >
            Contact us
          </NextLink>{" "}
          and we'll work out an arrangement.
        </p>
      </div>
    </>
  );
}

const PLANS: Plan[] = [
  {
    name: "Starter",
    plan: null,
    description: "For freelancers and very small teams getting started.",
    cta: "Start free",
    ctaHref: "/register",
    popular: false,
    features: [
      "Up to 2 team members",
      "Up to 50 customers",
      "Up to 200 estimates",
      "Up to 200 invoices",
      "Public estimate & invoice links",
      "Email support",
    ],
    missing: [
      "Task board (Kanban)",
      "File attachments",
      "Custom branding on exports",
      "Workflow automations",
      "Advanced reports",
    ],
  },
  {
    name: "Growth",
    plan: "growth",
    description:
      "For teams that need unlimited documents, a task board, and their own branding.",
    cta: `Start ${PLAN_TRIAL_DAYS}-day trial`,
    ctaHref: "/register",
    popular: true,
    features: [
      "Up to 5 team members",
      "Unlimited customers",
      "Unlimited estimates",
      "Unlimited invoices",
      "Task board (Kanban)",
      "Public estimate & invoice links",
      "1 GB file attachment storage",
      "Custom branding on exports",
      "Priority email support",
    ],
    missing: ["Workflow automations", "Advanced reports"],
  },
  {
    name: "Scale",
    plan: "scale",
    description:
      "For teams that want the work to start automatically, with deeper reports.",
    cta: `Start ${PLAN_TRIAL_DAYS}-day trial`,
    ctaHref: "/register",
    popular: false,
    features: [
      "Up to 10 team members",
      "Unlimited customers",
      "Unlimited estimates",
      "Unlimited invoices",
      "Task board (Kanban)",
      "Public estimate & invoice links",
      "10 GB file attachment storage",
      "Custom branding on exports",
      "Workflow automations",
      "Advanced reports & analytics",
      "Priority support",
    ],
    missing: [],
  },
];

interface Plan {
  name: string;
  plan: "growth" | "scale" | null;
  description: string;
  cta: string;
  ctaHref: string;
  popular: boolean;
  features: string[];
  missing: string[];
}
