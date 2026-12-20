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
      <fieldset className="flex items-center gap-3">
        <legend className="sr-only">Billing cycle</legend>
        <div className="inline-flex rounded-md border border-border bg-card p-0.5">
          {(["monthly", "annual"] as const).map((interval) => (
            <label
              key={interval}
              className={`cursor-pointer rounded-[5px] px-4 py-1.5 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring ${
                billingInterval === interval
                  ? "bg-foreground text-background"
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
        <span className="text-sm text-muted-foreground">
          Annual saves {ANNUAL_DISCOUNT_PERCENT}%
        </span>
      </fieldset>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-3">
        {PLANS.map(
          (
            {
              name,
              plan,
              description,
              cta,
              ctaHref,
              popular,
              features,
              missing,
            },
            index,
          ) => {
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
                className={`flex flex-col border-t-2 py-8 md:px-7 ${
                  popular
                    ? "border-primary bg-accent/40"
                    : "border-foreground/20"
                } ${index === 0 ? "md:pl-0" : "md:border-l md:border-l-border"}`}
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-lg font-medium text-foreground">
                    {name}
                  </h3>
                  {popular ? (
                    <span className="kicker !text-primary">Recommended</span>
                  ) : null}
                </div>
                <p className="mt-1 min-h-[2.5rem] text-sm text-muted-foreground">
                  {description}
                </p>

                <div className="mt-6 flex items-baseline gap-1.5">
                  <span className="font-display text-5xl leading-none text-foreground">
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

                <ul className="mt-8 flex flex-1 flex-col text-sm">
                  {features.map((f) => (
                    <li
                      key={f}
                      className="flex items-start gap-2.5 border-t border-border py-2"
                    >
                      <Check
                        aria-hidden
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary"
                      />
                      <span className="text-foreground">{f}</span>
                    </li>
                  ))}
                  {missing.map((f) => (
                    <li
                      key={f}
                      className="flex items-start gap-2.5 border-t border-border py-2 text-muted-foreground"
                    >
                      <X aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0" />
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

      <div className="mt-2 border-t border-border pt-5 text-sm text-muted-foreground">
        <p>
          Online card payments through Stripe are in development for the Scale
          plan.
        </p>
        <p className="mt-1">
          Need more than 10 team members?{" "}
          <NextLink
            href="/contact"
            className="text-foreground underline decoration-foreground/25 underline-offset-4 hover:decoration-foreground"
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
