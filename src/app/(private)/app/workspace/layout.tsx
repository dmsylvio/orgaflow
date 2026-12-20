import NextLink from "next/link";
import type { ReactNode } from "react";
import MainLogo from "@/components/logo";
import { WorkspaceUserMenu } from "./workspace-user-menu";

/**
 * Layout for the workspace flow (choose or create an organization).
 * The session is validated in `(private)/app/layout.tsx`.
 */
export default function WorkspaceLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <div className="app-ui min-h-dvh bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <NextLink href="/" aria-label="Orgaflow home">
            <MainLogo className="h-auto w-[6.25rem] fill-foreground" />
          </NextLink>
          <WorkspaceUserMenu />
        </div>
      </header>
      <main className="app-fade-in">{children}</main>
    </div>
  );
}
