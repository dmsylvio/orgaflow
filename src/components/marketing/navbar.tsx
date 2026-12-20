"use client";

import { BriefcaseBusiness, ChevronDown, LogOut, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import MainLogo from "@/components/logo";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { appPaths } from "@/lib/app-paths";
import { signOutAndRedirect, useSession } from "@/lib/auth-client";

const NAV_LINKS = [
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/compare", label: "Compare" },
  { href: "/about", label: "About" },
  { href: "/roadmap", label: "Roadmap" },
  { href: "/changelog", label: "Changelog" },
  { href: "/contact", label: "Contact" },
];

function getUserInitial(name?: string | null, email?: string | null) {
  const value = name?.trim() || email?.trim() || "?";
  return value[0]?.toUpperCase() ?? "?";
}

function UserMenu({ mobile = false }: { mobile?: boolean }) {
  const { data: session } = useSession();

  if (!session?.user) {
    return (
      <>
        <Link
          href="/login"
          className={
            mobile
              ? "rounded-lg border border-border px-3 py-2.5 text-center text-sm font-medium text-foreground hover:bg-muted"
              : "rounded-lg px-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-muted hover:text-foreground"
          }
        >
          Sign in
        </Link>
        <Button asChild className={mobile ? "justify-center" : "h-10 px-4"}>
          <Link href="/register">Start free</Link>
        </Button>
      </>
    );
  }

  const initial = getUserInitial(session.user.name, session.user.email);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={
            mobile
              ? "flex w-full items-center gap-3 rounded-lg border border-border px-3 py-2.5 text-left transition-colors hover:bg-muted"
              : "flex items-center gap-2.5 rounded-full border border-border py-1 pl-1 pr-3 shadow-sm transition-colors hover:bg-muted"
          }
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
            {initial}
          </span>
          <span
            className={
              mobile
                ? "min-w-0 flex-1"
                : "hidden min-w-0 max-w-[10rem] lg:block"
            }
          >
            <span className="block truncate text-sm font-medium text-foreground">
              {session.user.name ?? "Your account"}
            </span>
          </span>
          <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align={mobile ? "start" : "end"}
        sideOffset={mobile ? 10 : 4}
        className={mobile ? "w-[min(18rem,calc(100vw-4rem))]" : "w-64"}
      >
        <DropdownMenuLabel className="space-y-1">
          <p className="truncate text-sm font-medium text-foreground">
            {session.user.name ?? "Your account"}
          </p>
          <p className="truncate text-xs font-normal text-muted-foreground">
            {session.user.email}
          </p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={appPaths.workspace}>
            <BriefcaseBusiness className="h-4 w-4" />
            Open workspace
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => {
            void signOutAndRedirect("/");
          }}
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function MarketingNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (pathname) {
      setMobileOpen(false);
    }
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/80 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-6">
        <Link href="/" aria-label="Orgaflow home" className="shrink-0">
          <MainLogo className="h-auto w-28 fill-foreground" />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map(({ href, label }) => {
            const active =
              pathname === href || pathname?.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-accent text-primary"
                    : "text-foreground/70 hover:bg-muted hover:text-foreground"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <UserMenu />
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-foreground hover:bg-muted md:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-background px-4 pb-5 pt-3 shadow-pop md:hidden">
          <nav aria-label="Main" className="flex flex-col gap-0.5">
            {NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="rounded-lg px-3 py-2.5 text-[0.9375rem] font-medium text-foreground hover:bg-muted"
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2">
            <UserMenu mobile />
          </div>
        </div>
      )}
    </header>
  );
}
