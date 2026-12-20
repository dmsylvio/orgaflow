import {
  ArrowRight,
  BarChart3,
  Calculator,
  CalendarDays,
  Check,
  CheckCircle2,
  CircleDollarSign,
  Globe2,
  ListChecks,
  MessageCircle,
  Paperclip,
  Plus,
  Receipt,
  Repeat,
  Send,
  ShieldCheck,
  ThumbsUp,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
import type { Metadata } from "next";
import NextLink from "next/link";
import { HomeFaqJsonLd } from "@/components/json-ld";
import { ComparisonTable } from "@/components/marketing/comparison-table";
import {
  CtaBand,
  PrimaryCta,
  SecondaryCta,
  TextLink,
} from "@/components/marketing/cta-band";
import { FeatureTour } from "@/components/marketing/feature-tour";
import {
  BrowserFrame,
  ClientApprovalCard,
  DashboardMock,
  RevenueChart,
} from "@/components/marketing/product-mockups";
import { Reveal } from "@/components/marketing/reveal";
import {
  Eyebrow,
  SectionHeading,
} from "@/components/marketing/section-heading";
import { COMPETITORS } from "@/lib/competitors";
import { HOME_FAQS } from "@/lib/marketing-faq";
import { marketingMetadata } from "@/lib/marketing-metadata";
import {
  formatUsdPrice,
  getWorkspacePlanPrice,
  PLAN_TRIAL_DAYS,
} from "@/lib/subscription-plans";
import { cn } from "@/lib/utils";

export const metadata: Metadata = marketingMetadata({
  title: "Orgaflow: Estimate, Invoice & Job Software for Small Businesses",
  absolute: true,
  description:
    "Send estimates clients approve from a link, turn them into invoices, track payments, and start the work automatically. A simpler FreshBooks, QuickBooks, and Jobber alternative. Free plan.",
  path: "/",
});

const LIFECYCLE = [
  {
    title: "Send the estimate",
    body: "Line items, taxes, your logo. Share a secure link and see when it's viewed.",
  },
  {
    title: "Client approves",
    body: "They review the details and attachments, then approve. No account, no password.",
  },
  {
    title: "Invoice in one click",
    body: "Convert the approved estimate with nothing to retype. Make it recurring if you like.",
  },
  {
    title: "Track the payment",
    body: "Record payments by method. The invoice marks itself paid at a zero balance.",
  },
  {
    title: "The work starts",
    body: "An automation creates the task with an assignee and due date. The team picks it up.",
  },
];

const SMALL_FEATURES = [
  {
    Icon: Users,
    title: "Customers",
    body: "Every client's details, estimates, and invoices in one record.",
  },
  {
    Icon: Repeat,
    title: "Recurring invoices",
    body: "Bill on a schedule, with the option to send automatically.",
  },
  {
    Icon: ShieldCheck,
    title: "Team permissions",
    body: "Choose what each role can do, and hide prices when needed.",
  },
  {
    Icon: Paperclip,
    title: "File attachments",
    body: "Photos and documents on your work. 1 GB on Growth, 10 GB on Scale.",
  },
  {
    Icon: Globe2,
    title: "Multi-currency",
    body: "A default currency for the workspace, and per-document currencies.",
  },
  {
    Icon: CalendarDays,
    title: "Schedule",
    body: "Plan service visits on a calendar, repeat them, and bill the work.",
  },
];

const PLANS = [
  {
    name: "Starter",
    price: "Free",
    note: "Forever. No credit card.",
    points: ["2 team members", "50 customers", "200 estimates & 200 invoices"],
    featured: false,
  },
  {
    name: "Growth",
    price: `${formatUsdPrice(getWorkspacePlanPrice("growth", "monthly"))}`,
    note: `per month · ${PLAN_TRIAL_DAYS}-day free trial`,
    points: [
      "5 team members",
      "Unlimited documents",
      "Task board & custom branding",
    ],
    featured: true,
  },
  {
    name: "Scale",
    price: `${formatUsdPrice(getWorkspacePlanPrice("scale", "monthly"))}`,
    note: `per month · ${PLAN_TRIAL_DAYS}-day free trial`,
    points: ["10 team members", "Automations", "Advanced reports"],
    featured: false,
  },
];

const HERO_EVENTS = [
  {
    Icon: CheckCircle2,
    tint: "bg-emerald-50 text-emerald-600",
    title: "Estimate approved",
    meta: "Maple Street Bakery · $860",
  },
  {
    Icon: CircleDollarSign,
    tint: "bg-indigo-50 text-indigo-600",
    title: "Payment received",
    meta: "INV-0142 · Bank transfer",
  },
  {
    Icon: ListChecks,
    tint: "bg-amber-50 text-amber-600",
    title: "Task created automatically",
    meta: "Clean exhaust hood → Dana",
  },
];

const STEP_ICONS = [Send, ThumbsUp, Receipt, Wallet, ListChecks];

const SMALL_TINTS = [
  "bg-indigo-50 text-indigo-600",
  "bg-sky-50 text-sky-600",
  "bg-violet-50 text-violet-600",
  "bg-amber-50 text-amber-600",
  "bg-emerald-50 text-emerald-600",
  "bg-rose-50 text-rose-600",
];

export default function LandingPage() {
  return (
    <>
      <HomeFaqJsonLd />

      {/* ------------------------------------------------------------ */}
      {/* Hero                                                          */}
      {/* ------------------------------------------------------------ */}
      <section className="relative overflow-hidden bg-gradient-to-b from-accent via-background to-background">
        <div className="mx-auto max-w-4xl px-6 pt-16 text-center sm:pt-24">
          <Eyebrow className="bg-card shadow-card">
            Quote → Approved → Paid → Done
          </Eyebrow>
          <h1 className="mx-auto mt-6 max-w-3xl text-balance text-[2.5rem] font-semibold leading-[1.08] tracking-tight text-foreground sm:text-6xl">
            From the first quote to the{" "}
            <span className="text-primary">finished job</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">
            Orgaflow is estimate and invoice software for small businesses.
            Clients approve from a link, invoices are one click away, and the
            work starts on its own.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <PrimaryCta />
            <SecondaryCta href="#tour">Take the product tour</SecondaryCta>
          </div>
          <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            {[
              "Free plan forever",
              "No credit card",
              "Clients don't need an account",
            ].map((t) => (
              <li key={t} className="flex items-center gap-1.5">
                <CheckCircle2
                  aria-hidden
                  className="h-4 w-4 text-emerald-500"
                />
                {t}
              </li>
            ))}
          </ul>
        </div>

        <figure className="relative mx-auto mt-14 max-w-6xl px-4 pb-16 sm:mt-16 sm:px-6 sm:pb-24">
          <figcaption className="sr-only">
            The Orgaflow dashboard, showing revenue, open estimates, unpaid
            invoices, and recent activity such as an approved estimate and a
            task created by an automation.
          </figcaption>
          <div className="relative">
            <BrowserFrame>
              <DashboardMock />
            </BrowserFrame>
            <ul
              aria-label="A morning in Orgaflow"
              className="mt-6 grid gap-3 sm:grid-cols-3 lg:absolute lg:-bottom-8 lg:left-8 lg:right-8 lg:mt-0"
            >
              {HERO_EVENTS.map(({ Icon, tint, title, meta }) => (
                <li
                  key={title}
                  className="flex items-center gap-3 rounded-xl border border-border bg-card/95 p-3.5 shadow-pop backdrop-blur"
                >
                  <span
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                      tint,
                    )}
                  >
                    <Icon aria-hidden className="h-[1.125rem] w-[1.125rem]" />
                  </span>
                  <span className="min-w-0 text-sm">
                    <span className="block font-medium text-foreground">
                      {title}
                    </span>
                    <span className="block truncate text-muted-foreground">
                      {meta}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </figure>
      </section>

      {/* ------------------------------------------------------------ */}
      {/* Problem → lifecycle                                           */}
      {/* ------------------------------------------------------------ */}
      <section id="how-it-works" className="scroll-mt-20">
        <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
          <Reveal>
            <SectionHeading
              align="center"
              eyebrow="How it works"
              title={
                <>
                  Stop running jobs across{" "}
                  <span className="text-primary">five tabs</span>
                </>
              }
            >
              The quote is in a doc, the invoice in another app, and the job on
              a sticky note. Every handoff is a chance for something to slip.
              Orgaflow keeps one job connected from the first quote to the last
              task.
            </SectionHeading>
          </Reveal>

          <ol className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {LIFECYCLE.map(({ title, body }, i) => {
              const Icon = STEP_ICONS[i] ?? Check;
              return (
                <Reveal
                  as="li"
                  key={title}
                  delay={i * 60}
                  className="relative rounded-2xl border border-border bg-card p-5 shadow-card"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-primary">
                      <Icon aria-hidden className="h-5 w-5" />
                    </span>
                    <span className="text-xs font-semibold text-muted-foreground/70">
                      Step {i + 1}
                    </span>
                  </div>
                  <h3 className="mt-4 font-semibold text-foreground">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {body}
                  </p>
                </Reveal>
              );
            })}
          </ol>
        </div>
      </section>

      {/* ------------------------------------------------------------ */}
      {/* Product tour                                                  */}
      {/* ------------------------------------------------------------ */}
      <section id="tour" className="scroll-mt-16 bg-muted/50">
        <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
          <Reveal>
            <SectionHeading
              align="center"
              eyebrow="Product tour"
              title="One panel for the whole job"
            >
              Click through the parts of Orgaflow your team uses every day.
            </SectionHeading>
          </Reveal>
          <div className="mt-10">
            <FeatureTour />
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ */}
      {/* Features                                                      */}
      {/* ------------------------------------------------------------ */}
      <section id="features" className="scroll-mt-20">
        <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
          <Reveal>
            <SectionHeading
              align="center"
              eyebrow="Features"
              title="Everything you need to run client work"
            >
              Built for the person who wins the work and gets it done, not for
              the bookkeeper.
            </SectionHeading>
          </Reveal>

          <div className="mt-14 grid gap-5 lg:grid-cols-3">
            <Reveal className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-card sm:p-7">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <ThumbsUp aria-hidden className="h-5 w-5" />
              </span>
              <p className="mt-5 text-xs font-semibold text-primary">
                Client approval links
              </p>
              <h3 className="mt-1 text-xl font-semibold leading-snug">
                A yes from your client in one tap
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Clients open the estimate, check the attachments, and approve
                from their phone. You see the moment it's viewed.
              </p>
              <div
                aria-hidden
                className="mt-6 flex flex-1 items-end rounded-xl bg-muted/60 p-4"
              >
                <ClientApprovalCard className="w-full" />
              </div>
            </Reveal>

            <Reveal
              delay={60}
              className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-card sm:p-7"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Zap aria-hidden className="h-5 w-5" />
              </span>
              <p className="mt-5 text-xs font-semibold text-primary">
                Automations · Scale
              </p>
              <h3 className="mt-1 text-xl font-semibold leading-snug">
                Approved or paid? The task appears.
              </h3>
              <ol
                aria-label="Example automation"
                className="mt-6 flex flex-1 flex-col justify-center gap-2 rounded-xl bg-muted/60 p-4 text-sm"
              >
                {[
                  ["When", "Invoice paid", "bg-emerald-500"],
                  ["Then", "Create task", "bg-primary"],
                  ["Assign", "Dana · due in 3 days", "bg-amber-500"],
                ].map(([term, value, dot]) => (
                  <li
                    key={term}
                    className="flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-2.5 shadow-sm"
                  >
                    <span
                      aria-hidden
                      className={cn("h-2 w-2 shrink-0 rounded-full", dot)}
                    />
                    <span className="w-12 text-xs font-medium text-muted-foreground">
                      {term}
                    </span>
                    <span className="font-medium text-foreground">{value}</span>
                  </li>
                ))}
              </ol>
            </Reveal>

            <Reveal
              delay={120}
              className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-card sm:p-7"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <BarChart3 aria-hidden className="h-5 w-5" />
              </span>
              <p className="mt-5 text-xs font-semibold text-primary">
                Dashboard
              </p>
              <h3 className="mt-1 text-xl font-semibold leading-snug">
                Know where the money is
              </h3>
              <div
                aria-hidden
                className="mt-6 flex flex-1 items-center rounded-xl bg-muted/60 p-4"
              >
                <RevenueChart />
              </div>
            </Reveal>
          </div>

          <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SMALL_FEATURES.map(({ Icon, title, body }, i) => (
              <li
                key={title}
                className="flex gap-4 rounded-2xl border border-border bg-card p-5 shadow-card transition-shadow hover:shadow-card-hover"
              >
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                    SMALL_TINTS[i % SMALL_TINTS.length],
                  )}
                >
                  <Icon aria-hidden className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-semibold text-foreground">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-10 text-center">
            <TextLink href="/features">See every feature</TextLink>
          </p>
        </div>
      </section>

      {/* ------------------------------------------------------------ */}
      {/* Comparison                                                    */}
      {/* ------------------------------------------------------------ */}
      <section id="compare" className="scroll-mt-20 bg-muted/50">
        <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
          <Reveal>
            <SectionHeading
              align="center"
              eyebrow="Compare"
              title="How Orgaflow stacks up"
            >
              FreshBooks and QuickBooks are built around the books. Jobber is
              built for field crews. Orgaflow is built around the job, and it's
              honest about what it doesn't do.
            </SectionHeading>
          </Reveal>
          <Reveal delay={80} className="mt-12">
            <ComparisonTable />
          </Reveal>
          <ul className="mt-8 flex flex-wrap justify-center gap-3">
            {COMPETITORS.map(({ slug, name }) => (
              <li key={slug}>
                <NextLink
                  href={`/compare/${slug}`}
                  className="group inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground shadow-sm transition-colors hover:border-primary/40 hover:text-primary"
                >
                  Orgaflow vs {name}
                  <ArrowRight
                    aria-hidden
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  />
                </NextLink>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ------------------------------------------------------------ */}
      {/* Keep your accountant + founder                                */}
      {/* ------------------------------------------------------------ */}
      <section>
        <div className="mx-auto grid max-w-6xl gap-5 px-6 py-20 sm:py-28 md:grid-cols-2">
          <Reveal className="rounded-2xl border border-border bg-card p-8 shadow-card sm:p-10">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Calculator aria-hidden className="h-5 w-5" />
            </span>
            <h2 className="mt-6 text-2xl font-semibold tracking-tight sm:text-3xl">
              Keep your accountant.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Orgaflow covers everything from the first quote to the finished
              job, and leaves the bookkeeping to the tools made for it.
            </p>
          </Reveal>
          <Reveal
            delay={80}
            className="rounded-2xl bg-primary p-8 text-primary-foreground shadow-primary sm:p-10"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-white">
              <MessageCircle aria-hidden className="h-5 w-5" />
            </span>
            <h2 className="mt-6 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              The person who builds it answers.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-white/80 sm:text-lg">
              Orgaflow is built and supported by its founder, Sylvio Lima. The
              roadmap and changelog are public.
            </p>
            <p className="mt-6 flex flex-wrap gap-3">
              <NextLink
                href="/about"
                className="inline-flex h-10 items-center rounded-lg bg-white px-4 text-sm font-semibold text-primary transition-colors hover:bg-white/90"
              >
                About Orgaflow
              </NextLink>
              <NextLink
                href="/roadmap"
                className="inline-flex h-10 items-center rounded-lg border border-white/30 px-4 text-sm font-medium text-white transition-colors hover:bg-white/10"
              >
                See the roadmap
              </NextLink>
            </p>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------------ */}
      {/* Plans                                                         */}
      {/* ------------------------------------------------------------ */}
      <section className="bg-muted/50">
        <div className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
          <Reveal>
            <SectionHeading
              align="center"
              eyebrow="Pricing"
              title="Plans for every stage"
            />
          </Reveal>
          <ul className="mx-auto mt-12 grid max-w-5xl gap-5 md:grid-cols-3 md:items-center">
            {PLANS.map(({ name, price, note, points, featured }, i) => (
              <Reveal
                as="li"
                key={name}
                delay={i * 60}
                className={cn(
                  "relative flex flex-col rounded-2xl border bg-card p-7",
                  featured
                    ? "border-primary shadow-primary md:py-10"
                    : "border-border shadow-card",
                )}
              >
                {featured ? (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                    Most popular
                  </span>
                ) : null}
                <h3 className="text-lg font-semibold text-foreground">
                  {name}
                </h3>
                <p className="mt-4 text-4xl font-semibold tracking-tight text-foreground">
                  {price}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">{note}</p>
                <ul className="mt-6 flex flex-col gap-3 border-t border-border pt-6 text-sm">
                  {points.map((point) => (
                    <li key={point} className="flex items-center gap-2.5">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
                        <Check
                          aria-hidden
                          className="h-3 w-3"
                          strokeWidth={3}
                        />
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </ul>
          <p className="mt-10 text-center">
            <TextLink href="/pricing">Compare all plans</TextLink>
          </p>
        </div>
      </section>

      {/* ------------------------------------------------------------ */}
      {/* FAQ                                                           */}
      {/* ------------------------------------------------------------ */}
      <section>
        <div className="mx-auto max-w-3xl px-6 py-20 sm:py-28">
          <SectionHeading
            align="center"
            eyebrow="FAQ"
            title="Common questions"
          />
          <div className="mt-12 flex flex-col gap-3">
            {HOME_FAQS.map(({ q, a }) => (
              <details
                key={q}
                className="group rounded-xl border border-border bg-card shadow-card open:shadow-card-hover"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 px-5 py-4 font-medium text-foreground [&::-webkit-details-marker]:hidden">
                  {q}
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors group-open:bg-primary group-open:text-primary-foreground">
                    <Plus
                      aria-hidden
                      className="h-4 w-4 transition-transform duration-200 group-open:rotate-45"
                    />
                  </span>
                </summary>
                <p className="px-5 pb-5 leading-relaxed text-muted-foreground">
                  {a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
