"use client";

import { signOutAndRedirect, useSession } from "@/lib/auth-client";

export function WorkspaceUserMenu() {
  const { data: session } = useSession();
  if (!session?.user) return null;

  return (
    <div className="flex items-center gap-4 text-sm">
      <span className="hidden text-muted-foreground sm:inline">
        {session.user.email}
      </span>
      <button
        type="button"
        className="rounded-lg border border-border bg-card px-3 py-1.5 font-medium text-foreground shadow-sm transition-colors hover:bg-muted"
        onClick={() => void signOutAndRedirect("/")}
      >
        Log out
      </button>
    </div>
  );
}
