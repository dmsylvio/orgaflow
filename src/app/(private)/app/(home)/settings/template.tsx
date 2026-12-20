import type { ReactNode } from "react";

/**
 * Templates remount on every navigation (layouts do not), so the fade-in
 * replays for each page while the section list stays put.
 */
export default function SettingsTemplate({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <div className="app-fade-in flex min-w-0 flex-1 flex-col">{children}</div>
  );
}
