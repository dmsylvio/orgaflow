import { Instagram } from "lucide-react";
import Link from "next/link";
import MainLogo from "../logo";

const FOOTER_LINKS = {
  Product: [
    { label: "Features", href: "/features" },
    { label: "Product tour", href: "/#tour" },
    { label: "Pricing", href: "/pricing" },
    { label: "Changelog", href: "/changelog" },
    { label: "Roadmap", href: "/roadmap" },
  ],
  Compare: [
    { label: "All comparisons", href: "/compare" },
    { label: "vs FreshBooks", href: "/compare/freshbooks" },
    { label: "vs QuickBooks", href: "/compare/quickbooks" },
    { label: "vs Jobber", href: "/compare/jobber" },
  ],
  Company: [
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
  Legal: [
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms of Service", href: "/terms-of-service" },
    { label: "Cookie Policy", href: "/cookie-policy" },
  ],
};

export function MarketingFooter() {
  return (
    <footer className="border-t border-border bg-muted/40">
      <div className="mx-auto max-w-6xl px-6 pb-10 pt-16">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-6">
          <div className="col-span-2">
            <Link href="/" aria-label="Orgaflow home" className="inline-block">
              <MainLogo className="h-auto w-28 fill-foreground" />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Estimate and invoice software for small businesses, from the first
              quote to the finished job.
            </p>
            <div className="mt-6 flex gap-2 text-muted-foreground">
              <Link
                href="https://x.com/orgaflowapp"
                aria-label="Orgaflow on X"
                rel="noopener"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card transition-colors hover:border-primary/40 hover:text-primary"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="currentColor"
                >
                  <title>Twitter / X</title>
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </Link>
              <Link
                href="https://www.instagram.com/orgaflow.app"
                rel="noopener"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card transition-colors hover:border-primary/40 hover:text-primary"
              >
                <Instagram className="h-4 w-4" aria-hidden />
                <span className="sr-only">Instagram</span>
              </Link>
            </div>
          </div>

          {Object.entries(FOOTER_LINKS).map(([group, links]) => (
            <div key={group}>
              <h3 className="text-sm font-semibold text-foreground">{group}</h3>
              <ul className="mt-4 flex flex-col gap-2.5">
                {links.map(({ label, href }) => (
                  <li key={label}>
                    <Link
                      href={href}
                      className="text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} Orgaflow LLC. All rights reserved.</p>
          <p>Estimate, invoice, and job software for small businesses.</p>
        </div>
      </div>
    </footer>
  );
}
