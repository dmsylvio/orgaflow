import type { ReactNode } from "react";
import { SettingsNav } from "./_components/settings-nav";

/** Every `/app/settings/*` page: section list beside (or above) the content. */
export default function SettingsLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <div className="flex min-w-0 flex-1 flex-col md:flex-row">
      <SettingsNav />
      <div className="app-page flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
