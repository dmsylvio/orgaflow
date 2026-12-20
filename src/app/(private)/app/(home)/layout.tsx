import { and, eq } from "drizzle-orm";
import { ChevronsUpDown, Sparkles } from "lucide-react";
import { cookies } from "next/headers";
import NextLink from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import MainLogo from "@/components/logo";
import { appPaths } from "@/lib/app-paths";
import { isWorkspaceAccessible } from "@/lib/subscription-plans";
import { getCurrentSession } from "@/server/auth/session";
import { db } from "@/server/db";
import {
  organizationMembers,
  organizationSubscriptions,
  organizations,
} from "@/server/db/schemas";
import { syncOrganizationSubscriptionStatus } from "@/server/services/billing/sync-organization-subscription";
import { ACTIVE_ORGANIZATION_COOKIE } from "@/server/trpc/constants";
import { Breadcrumb } from "./_components/breadcrumb";
import { CommandMenu } from "./_components/command-menu";
import { MainNav } from "./_components/main-nav";
import { MobileNav } from "./_components/mobile-nav";
import { NewMenu } from "./_components/new-menu";
import { PaymentAlert } from "./_components/payment-alert";
import { UserMenu } from "./_components/user-menu";

const PLAN_LABELS: Record<string, string> = {
  starter: "Starter",
  growth: "Growth",
  scale: "Scale",
};

/**
 * `/app` root: requires session (parent layout) + active org cookie + membership.
 */
export default async function AppHomeLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const session = await getCurrentSession();
  if (!session?.user) {
    redirect("/login");
  }

  const userId =
    session.user && "id" in session.user
      ? (session.user as { id: string }).id
      : null;
  if (!userId) {
    redirect("/login");
  }

  const cookieStore = await cookies();
  const orgId = cookieStore.get(ACTIVE_ORGANIZATION_COOKIE)?.value?.trim();
  if (!orgId) {
    redirect(appPaths.workspace);
  }

  const [member] = await db
    .select({
      id: organizationMembers.id,
      subscriptionStatus: organizationSubscriptions.status,
      plan: organizationSubscriptions.plan,
      orgName: organizations.name,
    })
    .from(organizationMembers)
    .innerJoin(
      organizations,
      eq(organizations.id, organizationMembers.organizationId),
    )
    .leftJoin(
      organizationSubscriptions,
      eq(
        organizationSubscriptions.organizationId,
        organizationMembers.organizationId,
      ),
    )
    .where(
      and(
        eq(organizationMembers.organizationId, orgId),
        eq(organizationMembers.userId, userId),
      ),
    )
    .limit(1);

  if (!member) {
    redirect(appPaths.workspace);
  }

  const sub = await syncOrganizationSubscriptionStatus(db, orgId);
  const subscriptionStatus =
    sub?.status ?? member.subscriptionStatus ?? "active";

  if (!isWorkspaceAccessible(subscriptionStatus)) {
    redirect(appPaths.workspace);
  }

  const plan = sub?.plan ?? member.plan ?? null;
  const planLabel = plan ? (PLAN_LABELS[plan] ?? plan) : null;

  const orgInitial = member.orgName.trim().charAt(0).toUpperCase() || "O";

  const sidebar = (
    <>
      <div className="shrink-0 px-5 pb-4 pt-5">
        <NextLink href="/app" aria-label="Dashboard" className="inline-block">
          <MainLogo className="h-auto w-[6.25rem] fill-foreground" />
        </NextLink>
      </div>
      <div className="shrink-0 px-3 pb-3">
        <NextLink
          href={appPaths.workspace}
          className="flex items-center gap-3 rounded-xl border border-sidebar-border bg-card p-2.5 shadow-card transition-colors hover:border-primary/30"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground">
            {orgInitial}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-foreground">
              {member.orgName}
            </span>
            {planLabel ? (
              <span className="block truncate text-xs text-muted-foreground">
                {planLabel} plan
              </span>
            ) : null}
          </span>
          <ChevronsUpDown
            aria-hidden
            className="h-4 w-4 shrink-0 text-muted-foreground"
          />
        </NextLink>
      </div>
      <MainNav />
      {plan === "starter" ? (
        <div className="mx-3 mb-3 shrink-0 rounded-xl bg-accent p-4">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <Sparkles aria-hidden className="h-4 w-4 text-primary" />
            Upgrade to Growth
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Unlimited documents, the task board and your own branding.
          </p>
          <NextLink
            href="/app/settings/billing"
            className="mt-3 inline-flex h-8 w-full items-center justify-center rounded-lg bg-primary text-xs font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
          >
            See plans
          </NextLink>
        </div>
      ) : null}
      <div className="shrink-0 border-t border-sidebar-border p-3">
        <UserMenu />
      </div>
    </>
  );

  // The frame is h-dvh and only <main> scrolls (see `.app-frame` in
  // styles.css), so mobile browser bars never hide the bottom of a page.
  return (
    <div className="app-ui app-frame flex h-dvh overflow-hidden bg-background text-foreground">
      <aside className="hidden w-64 shrink-0 flex-col overflow-hidden border-r border-sidebar-border bg-sidebar md:flex">
        {sidebar}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="relative z-30 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-card px-4 md:px-8">
          <MobileNav>{sidebar}</MobileNav>
          <Breadcrumb />
          <div className="ml-auto flex items-center gap-2">
            <CommandMenu />
            <NewMenu />
          </div>
        </header>

        <main className="relative flex min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto">
          <PaymentAlert />
          {children}
        </main>
      </div>
    </div>
  );
}
