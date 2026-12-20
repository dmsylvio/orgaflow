"use client";

import { useQuery } from "@tanstack/react-query";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { isNavItemActive } from "../../_components/nav-config";

/** Vertical list on desktop, horizontal tabs on small screens. */
export function SettingsNav() {
  const trpc = useTRPC();
  const pathname = usePathname();
  const {
    data: items,
    isPending,
    isError,
  } = useQuery(trpc.iam.settingsNavigation.queryOptions());

  return (
    <>
      <aside className="hidden w-60 shrink-0 border-r border-border bg-card md:block">
        <nav
          aria-label="Settings sections"
          className="sticky top-0 flex flex-col gap-0.5 px-3 py-6"
        >
          <p className="px-3 pb-2 text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground/80">
            Settings
          </p>
          {isPending ? (
            <div className="flex flex-col gap-1 px-1">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="app-shimmer h-9 rounded-lg" />
              ))}
            </div>
          ) : null}
          {isError ? (
            <p className="px-2 text-xs text-destructive">
              Could not load settings.
            </p>
          ) : null}
          {items?.map((item) => {
            const active = isNavItemActive(pathname, item.href);
            return (
              <NextLink
                key={item.key}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-9 items-center rounded-lg px-3 text-sm transition-colors",
                  active
                    ? "bg-accent font-medium text-accent-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {item.label}
              </NextLink>
            );
          })}
        </nav>
      </aside>

      {items && items.length > 0 ? (
        <nav
          aria-label="Settings sections"
          className="flex shrink-0 gap-5 overflow-x-auto border-b border-border bg-card px-4 [scrollbar-width:none] md:hidden [&::-webkit-scrollbar]:hidden"
        >
          {items.map((item) => {
            const active = isNavItemActive(pathname, item.href);
            return (
              <NextLink
                key={item.key}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "-mb-px shrink-0 whitespace-nowrap border-b-2 py-2.5 text-sm transition-colors",
                  active
                    ? "border-primary font-medium text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {item.label}
              </NextLink>
            );
          })}
        </nav>
      ) : null}
    </>
  );
}
