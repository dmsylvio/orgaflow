"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarDays,
  Check,
  Clock3,
  FileText,
  Link2,
  ListTodo,
  Paperclip,
  Pencil,
  Plus,
  Receipt,
  Search,
  Trash2,
  X,
} from "lucide-react";
import NextLink from "next/link";
import { useState } from "react";
import { PageHeader } from "@/components/app/page-header";
import { StatusPill, type StatusTone } from "@/components/app/status-pill";
import { usePlanCheck } from "@/components/plan-gate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  RichTextContent,
  RichTextEditor,
} from "@/components/ui/rich-text-editor";
import { Spinner } from "@/components/ui/spinner";
import { useCanViewPrices } from "@/hooks/use-can-view-prices";
import {
  type CurrencyFormat,
  formatCurrencyDisplay,
} from "@/lib/currency-format";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { TaskDrawer } from "./task-drawer";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type Stage = {
  id: string;
  name: string;
  color: string | null;
  position: number;
  isSystem: boolean;
};

type Task = {
  id: string;
  stageId: string | null;
  title: string;
  description: string | null;
  priority: "low" | "medium" | "high" | "urgent";
  estimatedDurationMinutes: number | null;
  dueDate: Date | null;
  sourceType: string;
  sourceId: string | null;
  linkedDocumentType: "invoice" | "estimate" | null;
  createdAt: Date;
};

// ---------------------------------------------------------------------------
// Priority helpers
// ---------------------------------------------------------------------------

const PRIORITIES = [
  {
    value: "urgent",
    label: "Urgent",
    color: "bg-red-100 text-red-800 ring-1 ring-red-300",
  },
  { value: "high", label: "High", color: "bg-orange-100 text-orange-700" },
  { value: "medium", label: "Medium", color: "bg-yellow-100 text-yellow-700" },
  { value: "low", label: "Low", color: "bg-blue-100 text-blue-700" },
] as const;

type Priority = (typeof PRIORITIES)[number]["value"];

function PriorityBadge({ priority }: { priority: string }) {
  const p = PRIORITIES.find((x) => x.value === priority);
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        p?.color ?? "bg-muted text-muted-foreground",
      )}
    >
      {p?.label ?? priority}
    </span>
  );
}

function toInputDate(d: Date | null): string {
  if (!d) return "";
  return new Date(d).toISOString().split("T")[0] ?? "";
}

function formatDate(d: Date | null) {
  if (!d) return null;
  return new Date(d).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function formatEstimateMinutes(minutes: number | null): string | null {
  if (!minutes || minutes <= 0) return null;

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours > 0 && remainingMinutes > 0) {
    return `${hours}h ${remainingMinutes}m`;
  }

  if (hours > 0) {
    return `${hours}h`;
  }

  return `${remainingMinutes}m`;
}

function estimatedDurationMinutesToInputValue(minutes: number | null): string {
  if (!minutes || minutes <= 0) return "";

  const hours = minutes / 60;
  return Number.isInteger(hours) ? String(hours) : String(hours.toFixed(2));
}

function estimateInputToMinutes(value: string): number | null {
  const normalized = value.trim().replace(",", ".");
  if (!normalized) return null;

  const hours = Number(normalized);
  if (!Number.isFinite(hours) || hours <= 0) {
    return null;
  }

  return Math.round(hours * 60);
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDocDate(value: Date | string | null | undefined): string {
  if (!value) return "—";
  return new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// ---------------------------------------------------------------------------
// LinkedInvoicePanel — invoice-specific, independent implementation
// ---------------------------------------------------------------------------

type InvoiceDoc = {
  id: string;
  number: string;
  status: string;
  date: Date | string | null;
  dueDate: Date | string | null;
  notes: string | null;
  subTotal: string | null;
  total: string | null;
  tax: string | null;
  customer: { displayName: string; email: string | null };
  currency: NonNullable<CurrencyFormat>;
  items: Array<{
    id: string;
    name: string;
    description: string | null;
    unitName: string | null;
    quantity: string;
    price: string | null;
    total: string | null;
  }>;
  files: Array<{
    id: string;
    fileName: string;
    storageKey: string;
    mimeType: string;
    fileSize: number;
  }>;
};

function LinkedInvoicePanel({ doc }: { doc: InvoiceDoc }) {
  const { invoice: canViewPrices } = useCanViewPrices();
  return (
    <div className="space-y-4 rounded-xl border border-border bg-muted/30 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-foreground">{doc.number}</p>
          <p className="text-xs text-muted-foreground">
            {doc.customer.displayName}
            {doc.customer.email ? ` · ${doc.customer.email}` : ""}
          </p>
        </div>
        <div className="flex gap-3 text-xs text-muted-foreground">
          <span>
            Date:{" "}
            <strong className="text-foreground">
              {formatDocDate(doc.date)}
            </strong>
          </span>
          {doc.dueDate ? (
            <span>
              Due:{" "}
              <strong className="text-foreground">
                {formatDocDate(doc.dueDate)}
              </strong>
            </span>
          ) : null}
        </div>
      </div>

      {canViewPrices && (
        <div className="flex flex-wrap gap-4 text-xs">
          <span className="text-muted-foreground">
            Subtotal:{" "}
            <strong className="text-foreground">
              {formatCurrencyDisplay(doc.subTotal ?? "", doc.currency)}
            </strong>
          </span>
          <span className="text-muted-foreground">
            Tax:{" "}
            <strong className="text-foreground">
              {formatCurrencyDisplay(doc.tax ?? "", doc.currency)}
            </strong>
          </span>
          <span className="text-muted-foreground">
            Total:{" "}
            <strong className="text-foreground">
              {formatCurrencyDisplay(doc.total ?? "", doc.currency)}
            </strong>
          </span>
        </div>
      )}

      {doc.items.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground/60">
            Line items
          </p>
          <div className="space-y-1.5">
            {doc.items.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-2 rounded-lg bg-card px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-foreground">
                    {item.name}
                  </p>
                  {item.description ? (
                    <p className="text-xs text-muted-foreground">
                      {item.description}
                    </p>
                  ) : null}
                  <p className="text-xs text-muted-foreground">
                    Qty: {item.quantity}
                    {item.unitName ? ` · ${item.unitName}` : ""}
                    {canViewPrices && item.price
                      ? ` · ${formatCurrencyDisplay(item.price, doc.currency)} each`
                      : ""}
                  </p>
                </div>
                {canViewPrices && item.total ? (
                  <p className="shrink-0 text-xs font-semibold text-foreground">
                    {formatCurrencyDisplay(item.total, doc.currency)}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      )}

      {doc.files.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground/60">
            Files
          </p>
          <div className="space-y-1.5">
            {doc.files.map((file) => (
              <a
                key={file.id}
                href={file.storageKey}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-lg bg-card px-3 py-2 text-xs text-foreground hover:bg-accent"
              >
                <Paperclip className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <span className="truncate font-medium">{file.fileName}</span>
                <span className="ml-auto shrink-0 text-muted-foreground">
                  {formatBytes(file.fileSize)}
                </span>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// LinkedEstimatePanel — estimate-specific, independent implementation
// ---------------------------------------------------------------------------

type EstimateDoc = {
  id: string;
  number: string;
  status: string;
  date: Date | string | null;
  expiryDate: Date | string | null;
  notes: string | null;
  subTotal: string | null;
  total: string | null;
  tax: string | null;
  customer: { displayName: string; email: string | null };
  currency: NonNullable<CurrencyFormat>;
  items: Array<{
    id: string;
    name: string;
    description: string | null;
    unitName: string | null;
    quantity: string;
    price: string | null;
    total: string | null;
  }>;
  files: Array<{
    id: string;
    fileName: string;
    storageKey: string;
    mimeType: string;
    fileSize: number;
  }>;
};

function LinkedEstimatePanel({ doc }: { doc: EstimateDoc }) {
  const { estimate: canViewPrices } = useCanViewPrices();
  return (
    <div className="space-y-4 rounded-xl border border-border bg-muted/30 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-foreground">{doc.number}</p>
          <p className="text-xs text-muted-foreground">
            {doc.customer.displayName}
            {doc.customer.email ? ` · ${doc.customer.email}` : ""}
          </p>
        </div>
        <div className="flex gap-3 text-xs text-muted-foreground">
          <span>
            Date:{" "}
            <strong className="text-foreground">
              {formatDocDate(doc.date)}
            </strong>
          </span>
          {doc.expiryDate ? (
            <span>
              Expires:{" "}
              <strong className="text-foreground">
                {formatDocDate(doc.expiryDate)}
              </strong>
            </span>
          ) : null}
        </div>
      </div>

      {canViewPrices && (
        <div className="flex flex-wrap gap-4 text-xs">
          <span className="text-muted-foreground">
            Subtotal:{" "}
            <strong className="text-foreground">
              {formatCurrencyDisplay(doc.subTotal ?? "", doc.currency)}
            </strong>
          </span>
          <span className="text-muted-foreground">
            Tax:{" "}
            <strong className="text-foreground">
              {formatCurrencyDisplay(doc.tax ?? "", doc.currency)}
            </strong>
          </span>
          <span className="text-muted-foreground">
            Total:{" "}
            <strong className="text-foreground">
              {formatCurrencyDisplay(doc.total ?? "", doc.currency)}
            </strong>
          </span>
        </div>
      )}

      {doc.items.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground/60">
            Line items
          </p>
          <div className="space-y-1.5">
            {doc.items.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-2 rounded-lg bg-card px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-foreground">
                    {item.name}
                  </p>
                  {item.description ? (
                    <p className="text-xs text-muted-foreground">
                      {item.description}
                    </p>
                  ) : null}
                  <p className="text-xs text-muted-foreground">
                    Qty: {item.quantity}
                    {item.unitName ? ` · ${item.unitName}` : ""}
                    {canViewPrices && item.price
                      ? ` · ${formatCurrencyDisplay(item.price, doc.currency)} each`
                      : ""}
                  </p>
                </div>
                {canViewPrices && item.total ? (
                  <p className="shrink-0 text-xs font-semibold text-foreground">
                    {formatCurrencyDisplay(item.total, doc.currency)}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      )}

      {doc.files.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground/60">
            Files
          </p>
          <div className="space-y-1.5">
            {doc.files.map((file) => (
              <a
                key={file.id}
                href={file.storageKey}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-lg bg-card px-3 py-2 text-xs text-foreground hover:bg-accent"
              >
                <Paperclip className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <span className="truncate font-medium">{file.fileName}</span>
                <span className="ml-auto shrink-0 text-muted-foreground">
                  {formatBytes(file.fileSize)}
                </span>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// LinkedDocumentSection — loads and renders the appropriate panel
// ---------------------------------------------------------------------------

function LinkedDocumentSection({
  taskId,
  linkedDocumentType,
}: {
  taskId: string;
  linkedDocumentType: "invoice" | "estimate";
}) {
  const trpc = useTRPC();
  const { data, isPending } = useQuery(
    trpc.tasks.getLinkedDocument.queryOptions({ taskId }),
  );

  if (isPending) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-border p-4">
        <Spinner className="size-4 text-primary" label="Loading document" />
        <p className="text-xs text-muted-foreground">
          Loading linked document…
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-xl border border-border bg-muted/20 px-4 py-3">
        <p className="text-xs text-muted-foreground">
          The linked {linkedDocumentType} is no longer available.
        </p>
      </div>
    );
  }

  if (data.type === "invoice") {
    return <LinkedInvoicePanel doc={data.document} />;
  }

  return <LinkedEstimatePanel doc={data.document} />;
}

// ---------------------------------------------------------------------------
// ManualLinkSection — lets users on manual tasks link an invoice or estimate
// ---------------------------------------------------------------------------

type LinkDocType = "invoice" | "estimate";

const LINK_STATUS: Record<string, { label: string; tone: StatusTone }> = {
  DRAFT: { label: "Draft", tone: "slate" },
  PENDING: { label: "Pending", tone: "slate" },
  SENT: { label: "Sent", tone: "blue" },
  VIEWED: { label: "Viewed", tone: "violet" },
  APPROVED: { label: "Approved", tone: "emerald" },
  REJECTED: { label: "Rejected", tone: "rose" },
  EXPIRED: { label: "Expired", tone: "zinc" },
  PARTIALLY_PAID: { label: "Partly paid", tone: "amber" },
  PAID: { label: "Paid", tone: "emerald" },
  OVERDUE: { label: "Overdue", tone: "rose" },
  VOID: { label: "Void", tone: "zinc" },
  CANCELLED: { label: "Cancelled", tone: "zinc" },
};

type LinkOption = {
  id: string;
  number: string;
  customerName: string;
  status: string;
  amount: string | null;
};

function LinkStatus({ status }: { status: string }) {
  const cfg = LINK_STATUS[status] ?? { label: status, tone: "slate" as const };
  return <StatusPill tone={cfg.tone}>{cfg.label}</StatusPill>;
}

function DocIcon({
  type,
  className,
}: {
  type: LinkDocType;
  className?: string;
}) {
  const Icon = type === "invoice" ? Receipt : FileText;
  return (
    <span
      className={cn(
        "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
        type === "invoice"
          ? "bg-indigo-50 text-indigo-600"
          : "bg-sky-50 text-sky-600",
        className,
      )}
    >
      <Icon aria-hidden className="h-4 w-4" />
    </span>
  );
}

const MAX_LINK_RESULTS = 50;

function ManualLinkSection({
  currentId,
  currentType,
  onLink,
  onRemove,
}: {
  currentId: string | null;
  currentType: LinkDocType | null;
  onLink: (id: string, type: LinkDocType) => void;
  onRemove: () => void;
}) {
  const trpc = useTRPC();
  const { data: session } = useQuery(trpc.iam.session.queryOptions());
  const isOwner = session?.ability.isOwner ?? false;
  const permissions = session?.ability.permissions ?? [];
  const canViewInvoices = isOwner || permissions.includes("invoice:view");
  const canViewEstimates = isOwner || permissions.includes("estimate:view");
  const availableTypes: LinkDocType[] = [
    ...(canViewInvoices ? (["invoice"] as const) : []),
    ...(canViewEstimates ? (["estimate"] as const) : []),
  ];

  const [preferredType, setPreferredType] = useState<LinkDocType>(
    currentType ?? "invoice",
  );
  const [search, setSearch] = useState("");
  const [picking, setPicking] = useState(false);

  // Fall back to a type the member can see, without an effect.
  const linkType = availableTypes.includes(preferredType)
    ? preferredType
    : (availableTypes[0] ?? preferredType);

  const { data: invoices = [], isPending: invoicesPending } = useQuery({
    ...trpc.invoices.list.queryOptions(),
    enabled: canViewInvoices,
  });
  const { data: estimates = [], isPending: estimatesPending } = useQuery({
    ...trpc.estimates.list.queryOptions(),
    enabled: canViewEstimates,
  });

  const toOption = (
    doc: (typeof invoices)[number] | (typeof estimates)[number],
    number: string,
  ): LinkOption => ({
    id: doc.id,
    number,
    customerName: doc.customer.displayName,
    status: doc.status,
    amount:
      doc.total !== null && doc.total !== undefined
        ? formatCurrencyDisplay(String(doc.total), doc.currency)
        : null,
  });

  const optionsByType: Record<LinkDocType, LinkOption[]> = {
    invoice: invoices.map((inv) => toOption(inv, inv.invoiceNumber)),
    estimate: estimates.map((est) => toOption(est, est.estimateNumber)),
  };

  const query = search.trim().toLowerCase();
  const allOptions = optionsByType[linkType];
  const filtered = query
    ? allOptions.filter(
        (opt) =>
          opt.number.toLowerCase().includes(query) ||
          opt.customerName.toLowerCase().includes(query),
      )
    : allOptions;
  const visible = filtered.slice(0, MAX_LINK_RESULTS);
  const loading = linkType === "invoice" ? invoicesPending : estimatesPending;

  const current =
    currentId && currentType
      ? optionsByType[currentType].find((opt) => opt.id === currentId)
      : undefined;

  if (availableTypes.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border px-4 py-3">
        <p className="text-sm text-muted-foreground">
          You can work with tasks, but linking invoices or estimates requires
          document view permission.
        </p>
      </div>
    );
  }

  // A document is linked and the picker is closed: show it as a card.
  if (currentId && currentType && !picking) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 shadow-card">
        <DocIcon type={currentType} />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-foreground">
              {current?.number ??
                (currentType === "invoice" ? "Invoice" : "Estimate")}
            </span>
            {current ? <LinkStatus status={current.status} /> : null}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {current
              ? [current.customerName, current.amount]
                  .filter(Boolean)
                  .join(" · ")
              : `Linked ${currentType}`}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              setPreferredType(currentType);
              setPicking(true);
            }}
          >
            Change
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={onRemove}
            aria-label="Remove linked document"
            className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          >
            <X />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-card">
      <div className="space-y-3 border-b border-border p-3">
        <div className="flex items-center justify-between gap-2">
          {availableTypes.length > 1 ? (
            <div
              role="tablist"
              aria-label="Document type"
              className="inline-flex rounded-lg bg-muted p-1"
            >
              {availableTypes.map((type) => (
                <button
                  key={type}
                  type="button"
                  role="tab"
                  aria-selected={linkType === type}
                  onClick={() => {
                    setPreferredType(type);
                    setSearch("");
                  }}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all",
                    linkType === type
                      ? "bg-card text-foreground shadow-card"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {type === "invoice" ? "Invoices" : "Estimates"}
                  <span className="rounded-full bg-muted px-1.5 text-[10px] tabular-nums text-muted-foreground">
                    {optionsByType[type].length}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm font-medium text-foreground">
              {linkType === "invoice" ? "Invoices" : "Estimates"}
            </p>
          )}
          {picking ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                setPicking(false);
                setSearch("");
              }}
            >
              Cancel
            </Button>
          ) : null}
        </div>
        <div className="relative">
          <Search
            aria-hidden
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by number or customer…"
            aria-label={`Search ${linkType === "invoice" ? "invoices" : "estimates"}`}
            className="pl-9"
          />
        </div>
      </div>

      <ul className="max-h-72 divide-y divide-border overflow-y-auto">
        {loading ? (
          <li className="flex items-center gap-2 px-4 py-6 text-sm text-muted-foreground">
            <Spinner className="size-4 text-primary" label="Loading" />
            Loading…
          </li>
        ) : visible.length === 0 ? (
          <li className="px-4 py-8 text-center text-sm text-muted-foreground">
            {query
              ? "Nothing matches your search."
              : `No ${linkType === "invoice" ? "invoices" : "estimates"} yet.`}
          </li>
        ) : (
          visible.map((opt) => {
            const isCurrent = currentId === opt.id && currentType === linkType;
            return (
              <li key={opt.id}>
                <button
                  type="button"
                  onClick={() => {
                    onLink(opt.id, linkType);
                    setPicking(false);
                    setSearch("");
                  }}
                  className={cn(
                    "flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors",
                    isCurrent ? "bg-accent" : "hover:bg-muted/60",
                  )}
                >
                  <DocIcon type={linkType} className="h-8 w-8" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-foreground">
                      {opt.number}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {opt.customerName}
                    </span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    {opt.amount ? (
                      <span className="text-sm tabular-nums text-foreground">
                        {opt.amount}
                      </span>
                    ) : null}
                    <LinkStatus status={opt.status} />
                  </span>
                  {isCurrent ? (
                    <Check
                      aria-hidden
                      className="h-4 w-4 shrink-0 text-primary"
                    />
                  ) : null}
                </button>
              </li>
            );
          })
        )}
      </ul>
      {filtered.length > MAX_LINK_RESULTS ? (
        <p className="border-t border-border bg-muted/40 px-4 py-2 text-xs text-muted-foreground">
          Showing {MAX_LINK_RESULTS} of {filtered.length}. Search to narrow it
          down.
        </p>
      ) : null}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Add Task Dialog (completely independent)
// ---------------------------------------------------------------------------

function AddTaskDialog({
  open,
  onOpenChange,
  stages,
  defaultStageId,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  stages: Stage[];
  defaultStageId?: string;
  onSuccess: () => void;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [stageId, setStageId] = useState(defaultStageId ?? "");
  const [estimateHours, setEstimateHours] = useState("");
  const [dueDate, setDueDate] = useState("");
  const trpc = useTRPC();

  function reset() {
    setTitle("");
    setDescription("");
    setPriority("medium");
    setStageId(defaultStageId ?? "");
    setEstimateHours("");
    setDueDate("");
  }

  const create = useMutation(
    trpc.tasks.createTask.mutationOptions({
      onSuccess: () => {
        onSuccess();
        onOpenChange(false);
        reset();
        toast.success("Task created.");
      },
      onError: (e) =>
        toast.error("Couldn't create task", { description: e.message }),
    }),
  );

  const systemStage = stages.find((s) => s.isSystem);

  return (
    <TaskDrawer
      open={open}
      onOpenChange={(v) => {
        onOpenChange(v);
        if (!v) reset();
      }}
      title="Add Task"
      footer={
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            loading={create.isPending}
            disabled={create.isPending || !title.trim()}
            onClick={() =>
              create.mutate({
                title: title.trim(),
                description: description.trim() || null,
                priority,
                stageId: stageId || null,
                estimatedDurationMinutes: estimateInputToMinutes(estimateHours),
                dueDate: dueDate ? new Date(dueDate) : null,
              })
            }
          >
            Create Task
          </Button>
        </div>
      }
      widthClassName="max-w-[1120px]"
    >
      <div className="overflow-y-auto px-6 py-5">
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.85fr)]">
          {/* Left: title + description */}
          <div className="space-y-5">
            <div className="app-card p-4">
              <div className="space-y-1.5">
                <Label htmlFor="at-title">Title</Label>
                <Input
                  id="at-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="What needs to be done?"
                  autoFocus
                />
              </div>
              <div className="mt-4 space-y-1.5">
                <Label>
                  Description
                  <span className="text-xs text-muted-foreground">
                    (optional)
                  </span>
                </Label>
                <RichTextEditor
                  value={description}
                  onChange={setDescription}
                  placeholder="Add more details…"
                />
              </div>
            </div>
          </div>

          {/* Right: meta fields */}
          <div className="space-y-5">
            <div className="rounded-xl border border-border bg-muted/20 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Details
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
                <div className="space-y-1.5">
                  <Label htmlFor="at-priority">Priority</Label>
                  <select
                    id="at-priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as Priority)}
                    className="h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm text-foreground shadow-xs focus:outline-none focus:ring-1 focus:ring-ring"
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="at-stage">Stage</Label>
                  <select
                    id="at-stage"
                    value={stageId}
                    onChange={(e) => setStageId(e.target.value)}
                    className="h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm text-foreground shadow-xs focus:outline-none focus:ring-1 focus:ring-ring"
                  >
                    {systemStage ? (
                      <option value="">{systemStage.name} (default)</option>
                    ) : null}
                    {stages
                      .filter((s) => !s.isSystem)
                      .map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="at-estimate">
                    Estimate (hours){" "}
                    <span className="text-xs text-muted-foreground">
                      (optional)
                    </span>
                  </Label>
                  <Input
                    id="at-estimate"
                    type="number"
                    min="0"
                    step="0.25"
                    inputMode="decimal"
                    value={estimateHours}
                    onChange={(e) => setEstimateHours(e.target.value)}
                    placeholder="2.5"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="at-due">
                    Due Date{" "}
                    <span className="text-xs text-muted-foreground">
                      (optional)
                    </span>
                  </Label>
                  <Input
                    id="at-due"
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </TaskDrawer>
  );
}

// ---------------------------------------------------------------------------
// Edit Task Dialog (completely independent)
// ---------------------------------------------------------------------------

function EditTaskDialog({
  task,
  open,
  onOpenChange,
  stages,
  onSuccess,
  onDelete,
  isDeletePending,
}: {
  task: Task;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  stages: Stage[];
  onSuccess: () => void;
  onDelete: (id: string) => void;
  isDeletePending: boolean;
}) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? "");
  const [priority, setPriority] = useState<Priority>(task.priority);
  const [stageId, setStageId] = useState(task.stageId ?? "");
  const [estimateHours, setEstimateHours] = useState(
    estimatedDurationMinutesToInputValue(task.estimatedDurationMinutes),
  );
  const [dueDate, setDueDate] = useState(toInputDate(task.dueDate));
  const [linkedDocumentId, setLinkedDocumentId] = useState<string | null>(
    task.sourceId ?? null,
  );
  const [linkedDocumentType, setLinkedDocumentType] = useState<
    "invoice" | "estimate" | null
  >(task.linkedDocumentType ?? null);
  const [documentDrawerOpen, setDocumentDrawerOpen] = useState(false);
  const trpc = useTRPC();

  const update = useMutation(
    trpc.tasks.updateTask.mutationOptions({
      onSuccess: () => {
        onSuccess();
        onOpenChange(false);
        toast.success("Task updated.");
      },
      onError: (e) =>
        toast.error("Couldn't update task", { description: e.message }),
    }),
  );

  const systemStage = stages.find((s) => s.isSystem);
  const persistedLinkedDocumentType =
    linkedDocumentId === task.sourceId &&
    linkedDocumentType === task.linkedDocumentType
      ? linkedDocumentType
      : null;

  return (
    <>
      <TaskDrawer
        open={open}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setDocumentDrawerOpen(false);
          }
          onOpenChange(nextOpen);
        }}
        title="Edit Task"
        footer={
          <div className="flex items-center justify-between gap-3">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isDeletePending}
              onClick={() => {
                onDelete(task.id);
                onOpenChange(false);
              }}
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                loading={update.isPending}
                disabled={update.isPending || !title.trim()}
                onClick={() =>
                  update.mutate({
                    id: task.id,
                    title: title.trim(),
                    description: description.trim() || null,
                    priority,
                    stageId: stageId || null,
                    estimatedDurationMinutes:
                      estimateInputToMinutes(estimateHours),
                    dueDate: dueDate ? new Date(dueDate) : null,
                    linkedDocumentId:
                      task.sourceType === "manual"
                        ? linkedDocumentId
                        : undefined,
                    linkedDocumentType:
                      task.sourceType === "manual"
                        ? linkedDocumentType
                        : undefined,
                  })
                }
              >
                Save Changes
              </Button>
            </div>
          </div>
        }
        widthClassName="max-w-7xl"
      >
        <div className="overflow-y-auto px-6 py-5">
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(340px,0.85fr)]">
            {/* Left: title + description */}
            <div className="space-y-5">
              <div className="app-card p-4">
                <div className="space-y-1.5">
                  <Label htmlFor="et-title">Title</Label>
                  <Input
                    id="et-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    autoFocus
                  />
                </div>
                <div className="mt-4 space-y-1.5">
                  <Label>
                    Description{" "}
                    <span className="text-xs text-muted-foreground">
                      (optional)
                    </span>
                  </Label>
                  <RichTextEditor
                    value={description}
                    onChange={setDescription}
                    placeholder="Add more details…"
                  />
                </div>
              </div>
              {task.sourceType === "automation" ? (
                <div className="rounded-xl border border-border bg-muted/40 px-4 py-3">
                  <p className="text-xs text-muted-foreground">
                    This task was created automatically by a workflow
                    automation.
                  </p>
                </div>
              ) : null}

              {/* Manual link section */}
              {task.sourceType === "manual" ? (
                <div>
                  <div className="mb-2 flex items-center gap-1.5">
                    <Link2 className="h-4 w-4 text-muted-foreground" />
                    <Label className="text-sm font-medium text-foreground">
                      Linked document{" "}
                      <span className="text-xs font-normal text-muted-foreground">
                        (optional)
                      </span>
                    </Label>
                  </div>
                  <div>
                    <ManualLinkSection
                      currentId={linkedDocumentId}
                      currentType={linkedDocumentType}
                      onLink={(id, type) => {
                        setLinkedDocumentId(id);
                        setLinkedDocumentType(type);
                      }}
                      onRemove={() => {
                        setLinkedDocumentId(null);
                        setLinkedDocumentType(null);
                      }}
                    />
                  </div>
                </div>
              ) : null}
            </div>

            {/* Right: meta fields */}
            <div className="space-y-5">
              <div className="rounded-xl border border-border bg-muted/20 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Details
                </p>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
                  <div className="space-y-1.5">
                    <Label htmlFor="et-priority">Priority</Label>
                    <select
                      id="et-priority"
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as Priority)}
                      className="h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm text-foreground shadow-xs focus:outline-none focus:ring-1 focus:ring-ring"
                    >
                      {PRIORITIES.map((p) => (
                        <option key={p.value} value={p.value}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="et-stage">Stage</Label>
                    <select
                      id="et-stage"
                      value={stageId}
                      onChange={(e) => setStageId(e.target.value)}
                      className="h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm text-foreground shadow-xs focus:outline-none focus:ring-1 focus:ring-ring"
                    >
                      {systemStage ? (
                        <option value="">{systemStage.name} (default)</option>
                      ) : null}
                      {stages
                        .filter((s) => !s.isSystem)
                        .map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="et-estimate">
                      Estimate (hours){" "}
                      <span className="text-xs text-muted-foreground">
                        (optional)
                      </span>
                    </Label>
                    <Input
                      id="et-estimate"
                      type="number"
                      min="0"
                      step="0.25"
                      inputMode="decimal"
                      value={estimateHours}
                      onChange={(e) => setEstimateHours(e.target.value)}
                      placeholder="2.5"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="et-due">
                      Due Date{" "}
                      <span className="text-xs text-muted-foreground">
                        (optional)
                      </span>
                    </Label>
                    <Input
                      id="et-due"
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Linked document viewer (read-only, shown when a document is attached) */}
              {persistedLinkedDocumentType ? (
                <div className="app-card p-4">
                  <button
                    type="button"
                    onClick={() => setDocumentDrawerOpen(true)}
                    className="w-full rounded-lg border border-border bg-muted/30 px-4 py-3 text-left transition-colors hover:bg-accent/60"
                  >
                    <div className="flex items-center gap-2">
                      {persistedLinkedDocumentType === "invoice" ? (
                        <Receipt className="h-3.5 w-3.5 text-muted-foreground" />
                      ) : (
                        <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                      )}
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                        Linked {persistedLinkedDocumentType}
                      </p>
                    </div>
                    <p className="mt-2 text-sm text-foreground">
                      Open linked {persistedLinkedDocumentType} in a side drawer
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Changes to the linked document are read-only here.
                    </p>
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </TaskDrawer>

      {persistedLinkedDocumentType ? (
        <TaskDrawer
          open={documentDrawerOpen}
          onOpenChange={setDocumentDrawerOpen}
          title={
            persistedLinkedDocumentType === "invoice"
              ? "Linked Invoice"
              : "Linked Estimate"
          }
          description="Review the linked document without leaving the task flow."
          widthClassName="max-w-[980px]"
        >
          <div className="overflow-y-auto px-6 py-5">
            <div className="app-card p-4">
              <div className="mb-3 flex items-center gap-1.5">
                {persistedLinkedDocumentType === "invoice" ? (
                  <Receipt className="h-3.5 w-3.5 text-muted-foreground" />
                ) : (
                  <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                )}
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Linked {persistedLinkedDocumentType}
                </p>
              </div>
              <LinkedDocumentSection
                taskId={task.id}
                linkedDocumentType={persistedLinkedDocumentType}
              />
            </div>
          </div>
        </TaskDrawer>
      ) : null}
    </>
  );
}

// ---------------------------------------------------------------------------
// Task card
// ---------------------------------------------------------------------------

function TaskCard({
  task,
  onEdit,
}: {
  task: Task;
  onEdit: (task: Task) => void;
}) {
  const due = formatDate(task.dueDate);
  const estimate = formatEstimateMinutes(task.estimatedDurationMinutes);
  const isOverdue =
    task.dueDate &&
    new Date(task.dueDate) < new Date() &&
    task.priority !== "low";

  return (
    <button
      type="button"
      onClick={() => onEdit(task)}
      className="group w-full rounded-lg border border-border bg-card p-3 text-left shadow-sm transition-all hover:border-primary/40 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-ring"
    >
      <p className="text-sm font-medium text-foreground leading-snug line-clamp-2">
        {task.title}
      </p>
      {task.description ? (
        <RichTextContent
          html={task.description}
          className="mt-1.5 line-clamp-3 text-xs"
        />
      ) : null}
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <PriorityBadge priority={task.priority} />
        {estimate ? (
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Clock3 className="h-3 w-3" />
            {estimate}
          </span>
        ) : null}
        {due ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 text-xs",
              isOverdue ? "text-destructive" : "text-muted-foreground",
            )}
          >
            <CalendarDays className="h-3 w-3" />
            {due}
          </span>
        ) : null}
        {task.sourceType === "automation" ? (
          <span className="inline-flex items-center rounded-full bg-violet-100 px-2 py-0.5 text-xs font-medium text-violet-700">
            Auto
          </span>
        ) : null}
        {task.linkedDocumentType === "invoice" ? (
          <Badge variant="outline" className="gap-1 px-1.5 py-0 text-xs">
            <Receipt className="h-3 w-3" />
            Invoice
          </Badge>
        ) : null}
        {task.linkedDocumentType === "estimate" ? (
          <Badge variant="outline" className="gap-1 px-1.5 py-0 text-xs">
            <FileText className="h-3 w-3" />
            Estimate
          </Badge>
        ) : null}
      </div>
      <div className="absolute right-2 top-2 opacity-0 transition-opacity group-hover:opacity-100">
        <Pencil className="h-3 w-3 text-muted-foreground/40" />
      </div>
    </button>
  );
}

// ---------------------------------------------------------------------------
// Stage column
// ---------------------------------------------------------------------------

function StageColumn({
  stage,
  tasks,
  onAddTask,
  onEditTask,
}: {
  stage: Stage;
  tasks: Task[];
  onAddTask: (stageId: string) => void;
  onEditTask: (task: Task) => void;
}) {
  const color = stage.color ?? "#6b7280";

  return (
    <div
      className="flex flex-col rounded-xl border border-border bg-muted/40 overflow-hidden"
      style={{ borderTopColor: color, borderTopWidth: 3 }}
    >
      <div className="flex items-center justify-between px-3 py-2.5">
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: color }}
          />
          <span className="text-sm font-semibold text-foreground">
            {stage.name}
          </span>
          {tasks.length > 0 ? (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-muted px-1.5 text-xs font-medium text-muted-foreground">
              {tasks.length}
            </span>
          ) : null}
        </div>
        <button
          type="button"
          title="Add task"
          onClick={() => onAddTask(stage.id)}
          className="rounded p-1 text-muted-foreground/50 hover:bg-accent hover:text-foreground"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-2 overflow-y-auto px-2 pb-2">
        {tasks.map((task) => (
          <div key={task.id} className="relative">
            <TaskCard task={task} onEdit={onEditTask} />
          </div>
        ))}

        <button
          type="button"
          onClick={() => onAddTask(stage.id)}
          className="flex items-center gap-1.5 rounded-lg px-2 py-2 text-xs text-muted-foreground/60 hover:bg-accent/60 hover:text-muted-foreground"
        >
          <Plus className="h-3.5 w-3.5" />
          Add task
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function TasksPage() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const { allowed } = usePlanCheck("scale");

  const { data: stages = [], isPending: stagesPending } = useQuery({
    ...trpc.tasks.listStages.queryOptions(),
    enabled: allowed,
  });
  const { data: taskList = [], isPending: tasksPending } = useQuery({
    ...trpc.tasks.listTasks.queryOptions(),
    enabled: allowed,
  });
  const { data: featureData } = useQuery(
    trpc.tasks.getKanbanEnabled.queryOptions(),
  );

  const kanbanEnabled = featureData?.enabled ?? false;

  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [addDefaultStageId, setAddDefaultStageId] = useState<
    string | undefined
  >();
  const [editTarget, setEditTarget] = useState<Task | null>(null);

  function invalidate() {
    queryClient.invalidateQueries(trpc.tasks.listTasks.queryOptions());
  }

  function openAddForStage(stageId: string) {
    setAddDefaultStageId(stageId);
    setAddDialogOpen(true);
  }

  const remove = useMutation(
    trpc.tasks.deleteTask.mutationOptions({
      onSuccess: () => {
        invalidate();
        toast.success("Task deleted.");
      },
      onError: (e) =>
        toast.error("Couldn't delete task", { description: e.message }),
    }),
  );

  if (stagesPending || tasksPending) {
    return (
      <div className="flex min-h-0 flex-1 items-center justify-center py-24">
        <Spinner className="size-5 text-primary" label="Loading" />
      </div>
    );
  }

  if (!kanbanEnabled) {
    return (
      <div className="flex min-h-0 flex-1 items-center justify-center px-4 py-24">
        <div className="app-card flex max-w-sm flex-col items-center px-8 py-10 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-primary">
            <ListTodo className="h-5 w-5" />
          </span>
          <p className="mt-5 text-lg font-bold tracking-tight text-foreground">
            The task board is turned off
          </p>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Turn it on in Task Settings to track work on a kanban board.
          </p>
          <Button asChild className="mt-6">
            <NextLink href="/app/settings/kanban">Open Task Settings</NextLink>
          </Button>
        </div>
      </div>
    );
  }

  // Group tasks by stageId
  const systemStage = stages.find((s) => s.isSystem);
  const tasksByStage: Record<string, Task[]> = {};
  for (const stage of stages) {
    tasksByStage[stage.id] = [];
  }
  for (const task of taskList) {
    const key = task.stageId ?? systemStage?.id ?? "";
    const bucket = tasksByStage[key];
    if (key && bucket) {
      bucket.push(task as Task);
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PageHeader
        title="Tasks"
        description={`${taskList.length} task${taskList.length !== 1 ? "s" : ""}`}
        actions={
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setAddDefaultStageId(undefined);
              setAddDialogOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Task
          </Button>
        }
      />

      {/* Board */}
      <div className="flex flex-1 gap-4 overflow-x-auto pb-2">
        {stages.map((stage) => (
          <StageColumn
            key={stage.id}
            stage={stage}
            tasks={tasksByStage[stage.id] ?? []}
            onAddTask={openAddForStage}
            onEditTask={setEditTarget}
          />
        ))}

        {stages.length === 0 ? (
          <div className="flex w-full items-center justify-center">
            <p className="text-sm text-muted-foreground">
              No stages configured. Go to Settings → Task Settings to add
              stages.
            </p>
          </div>
        ) : null}
      </div>

      {/* Dialogs */}
      <AddTaskDialog
        open={addDialogOpen}
        onOpenChange={(v) => {
          setAddDialogOpen(v);
          if (!v) setAddDefaultStageId(undefined);
        }}
        stages={stages}
        defaultStageId={addDefaultStageId}
        onSuccess={invalidate}
      />

      {editTarget ? (
        <EditTaskDialog
          task={editTarget}
          open={!!editTarget}
          onOpenChange={(v) => {
            if (!v) setEditTarget(null);
          }}
          stages={stages}
          onSuccess={invalidate}
          onDelete={(id) => remove.mutate({ id })}
          isDeletePending={remove.isPending}
        />
      ) : null}
    </div>
  );
}
