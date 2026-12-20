import { and, eq } from "drizzle-orm";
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

  const sidebar = (
    <>
      <div className="shrink-0 px-4 pb-3 pt-4">
        <NextLink href="/app" aria-label="Dashboard" className="inline-block">
          <MainLogo className="h-auto w-[5.75rem] fill-foreground" />
        </NextLink>
        <div className="mt-4 border-t border-sidebar-border pt-3">
          <p className="truncate text-sm font-medium text-foreground">
            {member.orgName}
          </p>
          {planLabel ? (
            <p className="text-xs text-muted-foreground">
              {planLabel} plan
              {plan === "starter" ? (
                <>
                  {" · "}
                  <NextLink
                    href="/app/settings/billing"
                    className="text-primary underline-offset-2 hover:underline"
                  >
                    Upgrade
                  </NextLink>
                </>
              ) : null}
            </p>
          ) : null}
        </div>
      </div>
      <MainNav />
      <div className="shrink-0 border-t border-sidebar-border p-2">
        <UserMenu />
      </div>
    </>
  );

  // The frame is h-dvh and only <main> scrolls (see `.app-frame` in
  // styles.css), so mobile browser bars never hide the bottom of a page.
  return (
    <div className="app-ui app-frame flex h-dvh overflow-hidden bg-background text-foreground">
      <aside className="hidden w-60 shrink-0 flex-col overflow-hidden border-r border-sidebar-border bg-sidebar md:flex">
        {sidebar}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="relative z-30 flex h-12 shrink-0 items-center gap-3 border-b border-border bg-background px-3 md:px-6">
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
