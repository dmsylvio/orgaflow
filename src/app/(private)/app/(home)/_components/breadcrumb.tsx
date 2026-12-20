"use client";

import { useQuery } from "@tanstack/react-query";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { isNavItemActive } from "./nav-config";

export function Breadcrumb() {
  const trpc = useTRPC();
  const pathname = usePathname();
  const inSettings = pathname.startsWith("/app/settings");

  const { data: items } = useQuery(trpc.iam.navigation.queryOptions());
  const { data: settingsItems } = useQuery({
    ...trpc.iam.settingsNavigation.queryOptions(),
    enabled: inSettings,
  });

  const activeItem = items?.find((item) =>
    isNavItemActive(pathname, item.href),
  );
  const activeSetting = inSettings
    ? settingsItems?.find((item) => isNavItemActive(pathname, item.href))
    : undefined;

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex min-w-0 items-center gap-1.5 text-sm"
    >
      {activeItem ? (
        <NextLink
          href={activeItem.href}
          className={cn(
            "truncate",
            activeSetting
              ? "text-muted-foreground hover:text-foreground"
              : "font-medium text-foreground",
          )}
        >
          {activeItem.label}
        </NextLink>
      ) : null}
      {activeSetting ? (
        <>
          <span aria-hidden className="text-muted-foreground/60">
            /
          </span>
          <span className="truncate font-medium text-foreground">
            {activeSetting.label}
          </span>
        </>
      ) : null}
    </nav>
  );
}
