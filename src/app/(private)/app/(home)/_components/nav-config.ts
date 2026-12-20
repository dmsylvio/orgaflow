import {
  BarChart3,
  BookOpen,
  CalendarDays,
  FileText,
  LayoutDashboard,
  ListTodo,
  Receipt,
  RefreshCw,
  Settings,
  ShoppingBag,
  Users,
  Wallet,
} from "lucide-react";

export const NAV_ICONS: Record<string, typeof LayoutDashboard> = {
  "/app": LayoutDashboard,
  "/app/customers": Users,
  "/app/items": ShoppingBag,
  "/app/estimates": FileText,
  "/app/invoices": BookOpen,
  "/app/recurring-invoices": RefreshCw,
  "/app/tasks": ListTodo,
  "/app/schedule": CalendarDays,
  "/app/expenses": Wallet,
  "/app/payments": Receipt,
  "/app/reports": BarChart3,
  "/app/settings": Settings,
};

/**
 * Section titles for the numeric groups defined in `server/iam/menu.ts`.
 * Groups without a title get a plain divider.
 */
export const GROUP_LABELS: Record<number, string> = {
  1: "Sales & work",
};

export const CREATE_ACTIONS = [
  { href: "/app/estimates/create", label: "Estimate", Icon: FileText },
  { href: "/app/invoices/create", label: "Invoice", Icon: BookOpen },
  {
    href: "/app/recurring-invoices/create",
    label: "Recurring invoice",
    Icon: RefreshCw,
  },
];

export function isNavItemActive(pathname: string, href: string): boolean {
  if (pathname === href) return true;
  if (href === "/app") return pathname === "/app";
  return pathname.startsWith(`${href}/`);
}
