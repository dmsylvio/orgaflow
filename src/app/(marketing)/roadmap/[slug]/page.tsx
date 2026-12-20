import { Check } from "lucide-react";
import type { Metadata } from "next";
import NextLink from "next/link";
import { notFound } from "next/navigation";
import { marketingMetadata } from "@/lib/marketing-metadata";
import { ROADMAP_ITEMS, STATUS_CONFIG, type Status } from "@/lib/roadmap";

type PageProps = { params: Promise<{ slug: string }> };

const DETAILS_HEADING: Record<Status, string> = {
  shipped: "What was done",
  "in-progress": "What's being built",
  planned: "What's planned",
  considering: "What we're considering",
};

export const dynamicParams = false;

export function generateStaticParams() {
  return ROADMAP_ITEMS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = ROADMAP_ITEMS.find((entry) => entry.slug === slug);
  if (!item) return {};

  return marketingMetadata({
    title: `${item.title}: Roadmap`,
    description: item.description,
    path: `/roadmap/${slug}`,
  });
}

export default async function RoadmapItemPage({ params }: PageProps) {
  const { slug } = await params;
  const item = ROADMAP_ITEMS.find((entry) => entry.slug === slug);
  if (!item) notFound();

  const { Icon, title, description, status, category, details } = item;
  const { version, releaseDate } = item;
  const cfg = STATUS_CONFIG[status];
  const related = ROADMAP_ITEMS.filter(
    (entry) => entry.status === status && entry.slug !== slug,
  ).slice(0, 3);

  return (
    <article className="mx-auto max-w-3xl px-6 pb-20 pt-10 sm:pt-14">
      <NextLink
        href="/roadmap"
        className="text-sm text-foreground underline decoration-foreground/25 underline-offset-4 hover:decoration-foreground"
      >
        Back to roadmap
      </NextLink>

      <div className="mt-8 flex flex-wrap items-center gap-2">
        <Icon aria-hidden className="h-4 w-4 text-muted-foreground" />
        <span
          className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${cfg.badge} ${cfg.text}`}
        >
          {cfg.label}
        </span>
        <span className="kicker">{category}</span>
      </div>

      <h1 className="mt-5 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
        {title}
      </h1>
      <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
        {description}
      </p>
      {version ? (
        <p className="mt-4 text-sm text-muted-foreground">
          Released in{" "}
          <NextLink
            href="/changelog"
            className="text-foreground underline decoration-foreground/25 underline-offset-4 hover:decoration-foreground"
          >
            version {version}
          </NextLink>{" "}
          on {releaseDate}.
        </p>
      ) : (
        <p className="mt-4 text-sm text-muted-foreground">
          This isn't available yet, and the details may change before release.
        </p>
      )}

      <section className="mt-10 rounded-2xl border border-border bg-card p-6 shadow-card">
        <h2 className="text-2xl font-semibold tracking-tight">
          {DETAILS_HEADING[status]}
        </h2>
        <ul className="mt-4 border-b border-border">
          {details.map((detail) => (
            <li
              key={detail}
              className="flex items-start gap-3 border-t border-border py-3 leading-relaxed"
            >
              <Check
                aria-hidden
                className={`mt-1 h-4 w-4 shrink-0 ${
                  status === "shipped"
                    ? "text-primary"
                    : "text-muted-foreground"
                }`}
              />
              {detail}
            </li>
          ))}
        </ul>
      </section>

      {related.length > 0 ? (
        <section className="mt-12">
          <h2 className="text-xl font-semibold">More in {cfg.label}</h2>
          <ul className="mt-4 border-b border-border">
            {related.map((entry) => (
              <li key={entry.slug} className="border-t border-border">
                <NextLink
                  href={`/roadmap/${entry.slug}`}
                  className="block py-3 text-foreground transition-colors hover:text-primary"
                >
                  {entry.title}
                </NextLink>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-12 flex flex-col items-start gap-4 rounded-2xl bg-primary p-6 text-primary-foreground shadow-primary sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <p className="text-xl font-semibold text-white">
          Have feedback on this?
        </p>
        <NextLink
          href="/contact"
          className="inline-flex h-10 items-center rounded-lg bg-white px-4 text-sm font-semibold text-primary transition-colors hover:bg-white/90"
        >
          Contact us
        </NextLink>
      </section>
    </article>
  );
}
