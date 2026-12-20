import type { ReactNode } from "react";

/**
 * Every panel section except settings: one gutter for all pages, so pages
 * render their content and never their own padding.
 */
export default function PagesLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <div className="app-page flex min-w-0 flex-1 flex-col">{children}</div>
  );
}
