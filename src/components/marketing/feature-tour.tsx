"use client";

import { type ReactNode, useState } from "react";
import { cn } from "@/lib/utils";
import {
  AutomationMock,
  BrowserFrame,
  DashboardMock,
  EstimatesMock,
  InvoiceMock,
  KanbanMock,
  ReportsMock,
  ScheduleMock,
} from "./product-mockups";

type Tab = {
  id: string;
  label: string;
  title: string;
  body: string;
  plan: string;
  view: ReactNode;
};

const TABS: Tab[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    title: "See the whole business at a glance",
    body: "Revenue, open estimates, unpaid invoices, and what your team did today, all on one screen.",
    plan: "Every plan",
    view: <DashboardMock />,
  },
  {
    id: "estimates",
    label: "Estimates",
    title: "Estimates clients approve from a link",
    body: "Send a secure link. You see when it's viewed, and your client approves or declines without creating an account.",
    plan: "Every plan",
    view: <EstimatesMock />,
  },
  {
    id: "invoices",
    label: "Invoices",
    title: "One click from approved to invoiced",
    body: "Convert the estimate with nothing to retype, record partial payments, pick a PDF template, or make it recurring.",
    plan: "Every plan · branding on Growth and Scale",
    view: <InvoiceMock />,
  },
  {
    id: "schedule",
    label: "Schedule",
    title: "Plan visits and repeat them",
    body: "Put service visits on a calendar, set them to repeat, and bill for the work once it's done.",
    plan: "Every plan",
    view: <ScheduleMock />,
  },
  {
    id: "tasks",
    label: "Tasks",
    title: "A board your whole team can work from",
    body: "Assign tasks, set due dates, and move work across the board. Automated tasks are tagged so you know where they came from.",
    plan: "Growth and Scale",
    view: <KanbanMock />,
  },
  {
    id: "automations",
    label: "Automations",
    title: "The work starts the moment the client says yes",
    body: "When an estimate is approved or an invoice is paid, Orgaflow creates the task with an assignee and a due date.",
    plan: "Scale",
    view: <AutomationMock />,
  },
  {
    id: "reports",
    label: "Reports",
    title: "Numbers that run a small business",
    body: "Invoiced vs. collected, estimate win rate, and how long it takes to get paid, without an accounting degree.",
    plan: "Advanced reports on Scale",
    view: <ReportsMock />,
  },
];

export function FeatureTour() {
  const [active, setActive] = useState(0);
  const tab = TABS[active];

  const move = (from: number, step: number) => {
    const next = (from + step + TABS.length) % TABS.length;
    setActive(next);
    document.getElementById(`tour-tab-${TABS[next].id}`)?.focus();
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-12">
      <div
        role="tablist"
        aria-label="Orgaflow features"
        aria-orientation="vertical"
        className="-mx-6 flex gap-5 overflow-x-auto border-b border-border px-6 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:border-b-0 lg:border-l lg:px-0"
      >
        {TABS.map(({ id, label }, i) => {
          const selected = i === active;
          return (
            <button
              key={id}
              id={`tour-tab-${id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`tour-panel-${id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(i)}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown" || event.key === "ArrowRight") {
                  event.preventDefault();
                  move(i, 1);
                } else if (
                  event.key === "ArrowUp" ||
                  event.key === "ArrowLeft"
                ) {
                  event.preventDefault();
                  move(i, -1);
                }
              }}
              className={cn(
                "-mb-px shrink-0 border-b-2 py-3 text-left text-[0.9375rem] transition-colors lg:-mb-0 lg:-ml-px lg:border-b-0 lg:border-l-2 lg:py-2.5 lg:pl-4",
                selected
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              <span className="mr-3 hidden font-mono text-xs text-muted-foreground lg:inline">
                {String(i + 1).padStart(2, "0")}
              </span>
              {label}
            </button>
          );
        })}
      </div>

      <div
        id={`tour-panel-${tab.id}`}
        role="tabpanel"
        aria-labelledby={`tour-tab-${tab.id}`}
        className="min-w-0"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h3 className="font-display text-2xl leading-tight text-foreground sm:text-[1.75rem]">
            {tab.title}
          </h3>
          <p className="kicker">{tab.plan}</p>
        </div>
        <p className="mt-2 max-w-2xl text-muted-foreground">{tab.body}</p>
        <div className="mt-6">
          <BrowserFrame>{tab.view}</BrowserFrame>
        </div>
      </div>
    </div>
  );
}
