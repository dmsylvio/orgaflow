import {
  CalendarDays,
  Check,
  Globe2,
  Paperclip,
  Plus,
  Repeat,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { Metadata } from "next";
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
import { SectionHeading } from "@/components/marketing/section-heading";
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
    time: "09:12",
    title: "Estimate approved",
    meta: "Maple Street Bakery · $860",
  },
  {
    time: "11:40",
    title: "Payment received",
    meta: "INV-0142 · Bank transfer",
  },
  {
    time: "11:41",
    title: "Task created automatically",
    meta: "Clean exhaust hood → Dana",
  },
];

export default function LandingPage() {
  return (
    <>
      <HomeFaqJsonLd />

      {/* ------------------------------------------------------------ */}
      {/* Hero                                                          */}
      {/* ------------------------------------------------------------ */}
      <section>
        <div className="mx-auto max-w-6xl px-6 pt-14 sm:pt-20">
          <p className="kicker">Quote → Approved → Paid → Done</p>
          <div className="mt-5 grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-end">
            <h1 className="text-balance text-[clamp(2.75rem,6.2vw,5rem)] leading-[0.98] text-foreground">
              From the first quote to the <em>finished job</em>
            </h1>
            <div className="lg:pb-2">
              <p className="text-pretty text-lg leading-relaxed text-muted-foreground">
                Orgaflow is estimate and invoice software for small businesses.
                Clients approve from a link, invoices are one click away, and
                the work starts on its own.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <PrimaryCta />
                <SecondaryCta href="#tour">Take the product tour</SecondaryCta>
              </div>
              <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted-foreground">
                {[
                  "Free plan forever",
                  "No credit card",
                  "Clients don't need an account",
                ].map((t) => (
                  <li key={t} className="flex items-center gap-1.5">
                    <Check aria-hidden className="h-3.5 w-3.5 text-primary" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <figure className="mx-auto mt-14 max-w-6xl px-6 sm:mt-16">
          <figcaption className="sr-only">
            The Orgaflow dashboard, showing revenue, open estimates, unpaid
            invoices, and recent activity such as an approved estimate and a
            task created by an automation.
          </figcaption>
          <BrowserFrame>
            <DashboardMock />
          </BrowserFrame>
          <ol
            aria-label="A morning in Orgaflow"
            className="mt-px grid border-b border-border sm:grid-cols-3"
          >
            {HERO_EVENTS.map(({ time, title, meta }, i) => (
              <li
                key={title}
                className={cn(
                  "flex gap-4 py-4 sm:px-5",
                  i > 0 && "border-t border-border sm:border-l sm:border-t-0",
                  i === 0 && "sm:pl-0",
                )}
              >
                <span className="font-mono text-xs text-muted-foreground">
                  {time}
                </span>
                <span className="text-sm">
                  <span className="block text-foreground">{title}</span>
                  <span className="block text-muted-foreground">{meta}</span>
                </span>
              </li>
            ))}
          </ol>
        </figure>
      </section>

      {/* ------------------------------------------------------------ */}
      {/* Problem → lifecycle                                           */}
      {/* ------------------------------------------------------------ */}
      <section id="how-it-works" className="scroll-mt-20">
        <div className="mx-auto max-w-6xl px-6 py-24 sm:py-28">
          <Reveal>
            <SectionHeading
              eyebrow="How it works"
              title={
                <>
                  Stop running jobs across <em>five tabs</em>
                </>
              }
            >
              The quote is in a doc, the invoice in another app, and the job on
              a sticky note. Every handoff is a chance for something to slip.
              Orgaflow keeps one job connected from the first quote to the last
              task.
            </SectionHeading>
          </Reveal>

          <ol className="mt-14 grid gap-x-6 md:grid-cols-5">
            {LIFECYCLE.map(({ title, body }, i) => (
              <Reveal
                as="li"
                key={title}
                delay={i * 60}
                className="border-t border-foreground/25 py-5"
              >
                <span className="font-mono text-xs text-primary">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 font-medium text-foreground">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {body}
                </p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ------------------------------------------------------------ */}
      {/* Product tour                                                  */}
      {/* ------------------------------------------------------------ */}
      <section
        id="tour"
        className="scroll-mt-14 border-y border-border bg-sidebar"
      >
        <div className="mx-auto max-w-6xl px-6 py-24 sm:py-28">
          <Reveal>
            <SectionHeading
              eyebrow="Product tour"
              title="One panel for the whole job"
            >
              Click through the parts of Orgaflow your team uses every day.
            </SectionHeading>
          </Reveal>
          <div className="mt-12">
            <FeatureTour />
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ */}
      {/* Features                                                      */}
      {/* ------------------------------------------------------------ */}
      <section id="features" className="scroll-mt-20">
        <div className="mx-auto max-w-6xl px-6 py-24 sm:py-28">
          <Reveal>
            <SectionHeading
              eyebrow="Features"
              title="Everything you need to run client work"
            >
              Built for the person who wins the work and gets it done, not for
              the bookkeeper.
            </SectionHeading>
          </Reveal>

          <div className="mt-14 grid gap-px overflow-hidden rounded-md border border-border bg-border lg:grid-cols-3">
            <Reveal className="flex flex-col bg-card p-6 sm:p-7">
              <p className="kicker">Client approval links</p>
              <h3 className="mt-2 font-display text-2xl leading-tight">
                A yes from your client in one tap
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Clients open the estimate, check the attachments, and approve
                from their phone. You see the moment it's viewed.
              </p>
              <div aria-hidden className="mt-6 flex flex-1 items-end">
                <ClientApprovalCard className="w-full" />
              </div>
            </Reveal>

            <Reveal delay={60} className="flex flex-col bg-card p-6 sm:p-7">
              <p className="kicker">Automations · Scale</p>
              <h3 className="mt-2 font-display text-2xl leading-tight">
                Approved or paid? The task appears.
              </h3>
              <ol
                aria-label="Example automation"
                className="mt-6 flex flex-1 flex-col justify-end text-sm"
              >
                {[
                  ["When", "Invoice paid"],
                  ["Then", "Create task"],
                  ["Assign", "Dana · due in 3 days"],
                ].map(([term, value]) => (
                  <li
                    key={term}
                    className="grid grid-cols-[4.5rem_1fr] border-t border-border py-2.5 last:border-b"
                  >
                    <span className="font-mono text-xs leading-5 text-muted-foreground">
                      {term}
                    </span>
                    <span className="text-foreground">{value}</span>
                  </li>
                ))}
              </ol>
            </Reveal>

            <Reveal delay={120} className="flex flex-col bg-card p-6 sm:p-7">
              <p className="kicker">Dashboard</p>
              <h3 className="mt-2 font-display text-2xl leading-tight">
                Know where the money is
              </h3>
              <div aria-hidden className="mt-6 flex flex-1 items-end">
                <RevenueChart />
              </div>
            </Reveal>
          </div>

          <ul className="mt-12 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
            {SMALL_FEATURES.map(({ Icon, title, body }) => (
              <li
                key={title}
                className="flex gap-3 border-t border-border py-5"
              >
                <Icon
                  aria-hidden
                  strokeWidth={1.75}
                  className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground"
                />
                <div>
                  <h3 className="font-medium text-foreground">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-6">
            <TextLink href="/features">See every feature</TextLink>
          </p>
        </div>
      </section>

      {/* ------------------------------------------------------------ */}
      {/* Comparison                                                    */}
      {/* ------------------------------------------------------------ */}
      <section id="compare" className="scroll-mt-20 border-t border-border">
        <div className="mx-auto max-w-6xl px-6 py-24 sm:py-28">
          <Reveal>
            <SectionHeading eyebrow="Compare" title="How Orgaflow stacks up">
              FreshBooks and QuickBooks are built around the books. Jobber is
              built for field crews. Orgaflow is built around the job, and it's
              honest about what it doesn't do.
            </SectionHeading>
          </Reveal>
          <Reveal delay={80} className="mt-12">
            <ComparisonTable />
          </Reveal>
          <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-3">
            {COMPETITORS.map(({ slug, name }) => (
              <li key={slug}>
                <TextLink href={`/compare/${slug}`}>
                  Orgaflow vs {name}
                </TextLink>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ------------------------------------------------------------ */}
      {/* Keep your accountant + founder                                */}
      {/* ------------------------------------------------------------ */}
      <section className="border-t border-border bg-sidebar">
        <div className="mx-auto grid max-w-6xl md:grid-cols-2">
          <Reveal className="px-6 py-20 md:border-r md:border-border md:pr-12">
            <h2 className="text-[2.25rem] leading-[1.08] sm:text-[2.75rem]">
              Keep your accountant.
            </h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-muted-foreground">
              Orgaflow covers everything from the first quote to the finished
              job, and leaves the bookkeeping to the tools made for it.
            </p>
          </Reveal>
          <Reveal
            delay={80}
            className="border-t border-border px-6 py-20 md:border-t-0 md:pl-12"
          >
            <h2 className="text-[2.25rem] leading-[1.08] sm:text-[2.75rem]">
              The person who builds it answers.
            </h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-muted-foreground">
              Orgaflow is built and supported by its founder, Sylvio Lima. The
              roadmap and changelog are public.
            </p>
            <p className="mt-6 flex flex-wrap gap-x-8 gap-y-2">
              <TextLink href="/about">About Orgaflow</TextLink>
              <TextLink href="/roadmap">See the roadmap</TextLink>
            </p>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------------ */}
      {/* Plans                                                         */}
      {/* ------------------------------------------------------------ */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-6xl px-6 py-24 sm:py-28">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading eyebrow="Pricing" title="Plans for every stage" />
            <TextLink href="/pricing">Compare all plans</TextLink>
          </Reveal>
          <ul className="mt-12 grid md:grid-cols-3">
            {PLANS.map(({ name, price, note, points, featured }, i) => (
              <Reveal
                as="li"
                key={name}
                delay={i * 60}
                className={cn(
                  "border-t-2 py-6 md:px-6",
                  featured ? "border-primary" : "border-foreground/20",
                  i === 0 && "md:pl-0",
                  i > 0 && "md:border-l md:border-l-border",
                )}
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-medium text-foreground">{name}</h3>
                  {featured ? (
                    <span className="kicker !text-primary">Most popular</span>
                  ) : null}
                </div>
                <p className="mt-4 font-display text-5xl leading-none">
                  {price}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">{note}</p>
                <ul className="mt-6 flex flex-col gap-2 text-sm">
                  {points.map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <Check
                        aria-hidden
                        className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                      />
                      {point}
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* ------------------------------------------------------------ */}
      {/* FAQ                                                           */}
      {/* ------------------------------------------------------------ */}
      <section className="border-t border-border">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-24 sm:py-28 lg:grid-cols-[1fr_2fr]">
          <SectionHeading eyebrow="FAQ" title="Common questions" />
          <div className="border-b border-border">
            {HOME_FAQS.map(({ q, a }) => (
              <details key={q} className="group border-t border-border">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-lg text-foreground [&::-webkit-details-marker]:hidden">
                  {q}
                  <Plus
                    aria-hidden
                    className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-45"
                  />
                </summary>
                <p className="-mt-1 max-w-2xl pb-6 pr-8 leading-relaxed text-muted-foreground">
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
