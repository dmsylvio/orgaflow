"use client";

import { useQuery } from "@tanstack/react-query";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { GROUP_LABELS, isNavItemActive, NAV_ICONS } from "./nav-config";

/** Sidebar links, filtered by the member's permissions on the server. */
export function MainNav() {
  const trpc = useTRPC();
  const pathname = usePathname();
  const {
    data: items,
    isPending,
    isError,
  } = useQuery(trpc.iam.navigation.queryOptions());

  return (
    <nav
      aria-label="Main"
      className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {isPending ? (
        <div className="flex flex-col gap-1 px-1 py-1">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="app-shimmer h-9 rounded-lg" />
          ))}
        </div>
      ) : null}
      {isError ? (
        <p className="px-2 text-xs text-destructive">Could not load menu.</p>
      ) : null}

      {items?.map((item, index) => {
        const prev = items[index - 1];
        const startsNewGroup = prev && prev.group !== item.group;
        const groupLabel = GROUP_LABELS[item.group];
        const active = isNavItemActive(pathname, item.href);
        const Icon = NAV_ICONS[item.href];

        return (
          <div key={item.key}>
            {startsNewGroup ? (
              groupLabel ? (
                <p className="px-3 pb-1.5 pt-5 text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground/80">
                  {groupLabel}
                </p>
              ) : (
                <div className="mx-3 my-3 border-t border-sidebar-border" />
              )
            ) : null}
            <NextLink
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-9 items-center gap-3 rounded-lg px-3 text-sm transition-colors",
                active
                  ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {Icon ? (
                <Icon
                  strokeWidth={active ? 2.25 : 1.9}
                  className={cn(
                    "h-[1.125rem] w-[1.125rem] shrink-0",
                    active ? "text-primary" : "text-muted-foreground",
                  )}
                />
              ) : null}
              <span className="truncate">{item.label}</span>
            </NextLink>
          </div>
        );
      })}
    </nav>
  );
}
