"use client";

import { useQuery } from "@tanstack/react-query";
import { Command } from "cmdk";
import { FileText, Search, Settings } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useTRPC } from "@/trpc/client";
import { CREATE_ACTIONS, NAV_ICONS } from "./nav-config";

const GROUP_HEADING =
  "[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-muted-foreground";

const ITEM =
  "flex cursor-pointer items-center gap-2.5 rounded-sm px-2 py-1.5 text-sm text-foreground aria-selected:bg-muted [&_svg]:h-4 [&_svg]:w-4 [&_svg]:text-muted-foreground";

/** Top-bar search trigger and the ⌘K / Ctrl+K palette it opens. */
export function CommandMenu() {
  const trpc = useTRPC();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isMac, setIsMac] = useState(true);

  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform));
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const { data: navItems = [] } = useQuery(trpc.iam.navigation.queryOptions());
  const { data: settingsItems = [] } = useQuery({
    ...trpc.iam.settingsNavigation.queryOptions(),
    enabled: open,
  });

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden h-8 w-56 items-center gap-2 rounded-sm border border-border bg-card px-2.5 text-sm text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground lg:flex"
      >
        <Search className="h-3.5 w-3.5" />
        <span className="flex-1 text-left">Jump to…</span>
        <kbd className="app-num text-[11px] text-muted-foreground">
          {isMac ? "⌘K" : "Ctrl K"}
        </kbd>
      </button>
      <button
        type="button"
        aria-label="Search"
        onClick={() => setOpen(true)}
        className="flex h-8 w-8 items-center justify-center rounded-sm text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
      >
        <Search className="h-4 w-4" />
      </button>

      <Command.Dialog
        open={open}
        onOpenChange={setOpen}
        label="Command menu"
        overlayClassName="ui-fade fixed inset-0 z-[130] bg-stone-950/30"
        contentClassName="ui-pop fixed left-1/2 top-[14vh] z-[131] w-[min(34rem,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-md border border-border bg-card shadow-[0_12px_32px_-8px_rgba(28,25,23,0.25)]"
      >
        <div className="flex items-center gap-2.5 border-b border-border px-3">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <Command.Input
            autoFocus
            placeholder="Go to a page or create something"
            className="h-11 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>
        <Command.List className="max-h-[min(60vh,24rem)] overflow-y-auto px-1.5 pb-1.5">
          <Command.Empty className="px-3 py-8 text-center text-sm text-muted-foreground">
            Nothing matches that.
          </Command.Empty>

          <Command.Group heading="Create" className={GROUP_HEADING}>
            {CREATE_ACTIONS.map(({ href, label, Icon }) => (
              <Command.Item
                key={href}
                value={`new ${label}`}
                onSelect={() => go(href)}
                className={ITEM}
              >
                <Icon />
                New {label.toLowerCase()}
              </Command.Item>
            ))}
          </Command.Group>

          <Command.Group heading="Pages" className={GROUP_HEADING}>
            {navItems.map((item) => {
              const Icon = NAV_ICONS[item.href] ?? FileText;
              return (
                <Command.Item
                  key={item.key}
                  value={`go ${item.label}`}
                  onSelect={() => go(item.href)}
                  className={ITEM}
                >
                  <Icon />
                  {item.label}
                </Command.Item>
              );
            })}
          </Command.Group>

          {settingsItems.length > 0 ? (
            <Command.Group heading="Settings" className={GROUP_HEADING}>
              {settingsItems.map((item) => (
                <Command.Item
                  key={item.key}
                  value={`settings ${item.label}`}
                  onSelect={() => go(item.href)}
                  className={ITEM}
                >
                  <Settings />
                  {item.label}
                </Command.Item>
              ))}
            </Command.Group>
          ) : null}
        </Command.List>
      </Command.Dialog>
    </>
  );
}
