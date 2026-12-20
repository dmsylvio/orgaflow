import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import NextLink from "next/link";
import { BreadcrumbJsonLd } from "@/components/json-ld";
import { ComparisonTable } from "@/components/marketing/comparison-table";
import { CtaBand } from "@/components/marketing/cta-band";
import { PageHero } from "@/components/marketing/page-hero";
import { Reveal } from "@/components/marketing/reveal";
import { COMPETITORS } from "@/lib/competitors";
import { marketingMetadata } from "@/lib/marketing-metadata";

export const metadata: Metadata = marketingMetadata({
  title: "Orgaflow vs FreshBooks, QuickBooks & Jobber: Honest Comparison",
  description:
    "Compare Orgaflow with FreshBooks, QuickBooks Online, and Jobber on price, team members, estimate approval, invoicing, task boards, and automations, including where each one is the better fit.",
  path: "/compare",
});

export default function ComparePage() {
  return (
    <>
      <BreadcrumbJsonLd items={[{ name: "Compare", path: "/compare" }]} />
      <PageHero
        eyebrow="Compare"
        title="Orgaflow vs. the tools you're weighing"
      >
        A side-by-side look at price, team size, and features, including the
        things other tools do that Orgaflow doesn't.
      </PageHero>

      <section className="mx-auto max-w-6xl px-6 py-14">
        <Reveal>
          <ComparisonTable />
        </Reveal>
      </section>

      <section className="border-t border-border">
        <div className="mx-auto max-w-6xl px-6 pb-24 pt-20">
          <h2 className="text-[2.25rem] leading-[1.08] sm:text-[2.75rem]">
            Head-to-head comparisons
          </h2>
          <ul className="mt-10 grid md:grid-cols-3">
            {COMPETITORS.map(({ slug, name, category, summary }, i) => (
              <Reveal
                as="li"
                key={slug}
                delay={i * 60}
                className={i > 0 ? "md:border-l md:border-border" : undefined}
              >
                <NextLink
                  href={`/compare/${slug}`}
                  className={`group flex h-full flex-col border-t border-foreground/25 py-6 transition-colors hover:bg-muted/40 ${i === 0 ? "md:pr-6" : "md:px-6"}`}
                >
                  <p className="kicker">{category}</p>
                  <h3 className="mt-2 font-display text-2xl">
                    Orgaflow vs {name}
                  </h3>
                  <p className="mt-3 line-clamp-4 flex-1 text-sm leading-relaxed text-muted-foreground">
                    {summary}
                  </p>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-[0.9375rem] underline decoration-foreground/25 underline-offset-4 group-hover:decoration-foreground">
                    Read comparison
                    <ArrowRight
                      aria-hidden
                      className="h-3.5 w-3.5 text-primary transition-transform group-hover:translate-x-0.5"
                    />
                  </span>
                </NextLink>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand title="See for yourself, free." />
    </>
  );
}
