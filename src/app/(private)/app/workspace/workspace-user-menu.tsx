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
        className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
        onClick={() => void signOutAndRedirect("/")}
      >
        Log out
      </button>
    </div>
  );
}
