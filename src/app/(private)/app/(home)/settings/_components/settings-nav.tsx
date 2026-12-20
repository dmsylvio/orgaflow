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
      <aside className="hidden w-52 shrink-0 border-r border-border md:block">
        <nav
          aria-label="Settings sections"
          className="sticky top-0 flex flex-col gap-px px-2 py-4"
        >
          {isPending ? (
            <div className="flex flex-col gap-1 px-1">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="app-shimmer h-7 rounded-sm" />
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
                  "flex h-8 items-center rounded-sm px-2 text-sm transition-colors",
                  active
                    ? "bg-card font-medium text-foreground shadow-[0_0_0_1px_hsl(var(--border))]"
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
          className="flex shrink-0 gap-4 overflow-x-auto border-b border-border px-4 [scrollbar-width:none] md:hidden [&::-webkit-scrollbar]:hidden"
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
                    ? "border-foreground font-medium text-foreground"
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
