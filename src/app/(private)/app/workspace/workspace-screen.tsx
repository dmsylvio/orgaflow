"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Building2, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { CurrencyPicker } from "@/components/ui/currency-picker";
import { Input } from "@/components/ui/input";
import { LanguagePicker } from "@/components/ui/language-picker";
import { appPaths } from "@/lib/app-paths";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import {
  createOrganizationDetailsSchema,
  createOrganizationInputSchema,
  type WorkspaceBillingInterval,
  type WorkspacePlan,
} from "@/schemas/workspace";
import { useTRPC } from "@/trpc/client";
import { OrgList, PlanPicker, planLabel, planPrice } from "./workspace-ui";

// ---------------------------------------------------------------------------
// Local primitives
// ---------------------------------------------------------------------------

interface FormFieldProps {
  label: string;
  htmlFor: string;
  children: ReactNode;
  hint?: string;
  optional?: boolean;
}

function FormField({
  label,
  htmlFor,
  children,
  hint,
  optional,
}: FormFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-foreground">
        {label}
        {optional ? (
          <span className="ml-1.5 text-xs font-normal text-muted-foreground">
            Optional
          </span>
        ) : null}
      </label>
      {children}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

/** Settings-style row: what it is on the left, the fields on the right. */
function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="app-card grid gap-5 p-5 sm:p-6 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-8">
      <div>
        <h2 className="text-[0.9375rem] font-semibold text-foreground">
          {title}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  );
}

type FlowStep = "pick-org" | "create-details" | "create-plan";

function FlowHeader({
  step,
  title,
  description,
  onBack,
  backLabel,
}: {
  step: 1 | 2;
  title: string;
  description: string;
  onBack: () => void;
  backLabel: string;
}) {
  return (
    <header className="mb-8">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        {backLabel}
      </button>
      <div className="flex items-center gap-3">
        <div className="flex gap-1.5" aria-hidden>
          {[1, 2].map((n) => (
            <span
              key={n}
              className={cn(
                "h-1.5 w-10 rounded-full",
                n <= step ? "bg-primary" : "bg-border",
              )}
            />
          ))}
        </div>
        <p className="text-xs font-medium text-primary">Step {step} of 2</p>
      </div>
      <h1 className="app-page-title mt-3">{title}</h1>
      <p className="mt-1.5 max-w-xl text-sm text-muted-foreground">
        {description}
      </p>
    </header>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export function WorkspaceScreen() {
  const trpc = useTRPC();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: organizations, isPending } = useQuery(
    trpc.workspace.listMyOrganizations.queryOptions(),
  );

  const [step, setStep] = useState<FlowStep>("pick-org");

  // Start each step at the top of the page.
  // biome-ignore lint/correctness/useExhaustiveDependencies: step is the trigger
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step]);
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null);
  const [orgName, setOrgName] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [region, setRegion] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [businessPhone, setBusinessPhone] = useState("");
  const [languageCode, setLanguageCode] = useState("en");
  const [defaultCurrencyId, setDefaultCurrencyId] = useState("");
  const [selectedPlan, setSelectedPlan] = useState<WorkspacePlan | null>(null);
  const [billingInterval, setBillingInterval] =
    useState<WorkspaceBillingInterval>("monthly");

  const referenceEnabled = step === "create-details" || step === "create-plan";

  const { data: currencyOptions = [], isPending: currenciesPending } = useQuery(
    {
      ...trpc.workspace.listCurrencies.queryOptions(),
      enabled: referenceEnabled,
    },
  );

  const { data: languageOptions = [], isPending: languagesPending } = useQuery({
    ...trpc.workspace.listLanguages.queryOptions(),
    enabled: referenceEnabled,
  });

  const referencePending = currenciesPending || languagesPending;

  useEffect(() => {
    if (currencyOptions.length > 0 && !defaultCurrencyId) {
      const usd = currencyOptions.find((c) => c.code === "USD");
      if (usd) setDefaultCurrencyId(usd.id);
    }
  }, [currencyOptions, defaultCurrencyId]);

  const setActive = useMutation(
    trpc.workspace.setActiveOrganization.mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries();
        router.push(appPaths.home);
        router.refresh();
      },
      onError: (e) => {
        toast.error("Couldn't open organization", { description: e.message });
      },
    }),
  );

  const createOrg = useMutation(
    trpc.workspace.createOrganization.mutationOptions({
      onError: (e) => {
        toast.error("Couldn't create organization", { description: e.message });
      },
    }),
  );

  const resumeCheckout = useMutation(
    trpc.workspace.resumeOrganizationCheckout.mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries();
      },
      onError: (e) => {
        toast.error("Couldn't continue checkout", { description: e.message });
      },
    }),
  );

  function buildDetailsPayload() {
    return {
      name: orgName,
      addressLine1,
      addressLine2,
      city,
      region,
      postalCode,
      businessPhone,
      languageCode,
      defaultCurrencyId,
    };
  }

  async function handleAccessOrganization(organizationId: string) {
    try {
      await setActive.mutateAsync({ organizationId });
    } catch {
      // error handled in mutation onError
    }
  }

  async function handleCreateOrganization() {
    if (!selectedPlan) {
      toast.warning("Plan required", {
        description: "Choose a plan before creating the organization.",
      });
      return;
    }

    const parsed = createOrganizationInputSchema.safeParse({
      ...buildDetailsPayload(),
      plan: selectedPlan,
      billingInterval,
    });

    if (!parsed.success) {
      const first = parsed.error.issues[0];
      toast.error("Check your details", {
        description: first?.message ?? "Review the form fields and try again.",
      });
      return;
    }

    try {
      const result = await createOrg.mutateAsync(parsed.data);

      if (result.next.type === "redirect") {
        window.location.href = result.next.url;
        return;
      }
    } catch {
      // error handled in mutation onError
    }
  }

  async function handleResumeBilling(organizationId: string) {
    try {
      const result = await resumeCheckout.mutateAsync({ organizationId });
      window.location.href = result.url;
    } catch {
      // error handled in mutation onError
    }
  }

  function handleStartCreate() {
    setOrgName("");
    setAddressLine1("");
    setAddressLine2("");
    setCity("");
    setRegion("");
    setPostalCode("");
    setBusinessPhone("");
    setLanguageCode("en");
    setDefaultCurrencyId("");
    setSelectedPlan(null);
    setBillingInterval("monthly");
    setStep("create-details");
  }

  function handleDetailsNext() {
    const parsed = createOrganizationDetailsSchema.safeParse(
      buildDetailsPayload(),
    );
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      toast.error("Check your details", {
        description: first?.message ?? "Review the form fields and try again.",
      });
      return;
    }
    setStep("create-plan");
  }

  // -------------------------------------------------------------------------
  // Loading
  // -------------------------------------------------------------------------

  if (isPending) {
    return (
      <div className="mx-auto max-w-2xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
        <div className="app-shimmer h-6 w-40 rounded-md" />
        <div className="app-shimmer mt-3 h-4 w-72 rounded-md" />
        <div className="mt-8 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card shadow-card">
          {[0, 1].map((i) => (
            <div key={i} className="flex items-center gap-4 px-5 py-4">
              <div className="app-shimmer h-11 w-11 rounded-xl" />
              <div className="app-shimmer h-4 w-48 rounded-md" />
            </div>
          ))}
        </div>
        <span className="sr-only">Loading your workspaces</span>
      </div>
    );
  }

  const orgList = organizations ?? [];

  // -------------------------------------------------------------------------
  // Step 1 — Details
  // -------------------------------------------------------------------------

  if (step === "create-details") {
    const canSubmitReferences =
      languageOptions.length > 0 && currencyOptions.length > 0;

    return (
      <div className="mx-auto max-w-3xl px-4 pb-16 pt-8 sm:px-6">
        <FlowHeader
          step={1}
          title="New workspace"
          description="One workspace per business. This is what appears on your estimates and invoices."
          onBack={() => setStep("pick-org")}
          backLabel={orgList.length > 0 ? "Workspaces" : "Back"}
        />

        {referencePending ? (
          <div className="app-card space-y-4 p-6">
            <div className="app-shimmer h-10 rounded-md" />
            <div className="app-shimmer h-10 rounded-md" />
            <div className="app-shimmer h-10 rounded-md" />
          </div>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              handleDetailsNext();
            }}
            className="flex flex-col gap-4"
          >
            <FormSection
              title="Business"
              description="The web address is made from the name."
            >
              <FormField label="Business name" htmlFor="org-name">
                <Input
                  id="org-name"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  placeholder="Harbor Plumbing Co."
                  autoComplete="organization"
                  autoFocus
                />
              </FormField>
              <FormField label="Phone" htmlFor="org-phone" optional>
                <Input
                  id="org-phone"
                  type="tel"
                  value={businessPhone}
                  onChange={(e) => setBusinessPhone(e.target.value)}
                  autoComplete="tel"
                  className="sm:max-w-xs"
                />
              </FormField>
            </FormSection>

            <FormSection
              title="Address"
              description="Printed in the header of your documents."
            >
              <FormField label="Street address" htmlFor="org-addr1">
                <Input
                  id="org-addr1"
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  autoComplete="address-line1"
                />
              </FormField>
              <FormField label="Apartment, suite" htmlFor="org-addr2" optional>
                <Input
                  id="org-addr2"
                  value={addressLine2}
                  onChange={(e) => setAddressLine2(e.target.value)}
                  autoComplete="address-line2"
                />
              </FormField>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,0.8fr)]">
                <FormField label="City" htmlFor="org-city">
                  <Input
                    id="org-city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    autoComplete="address-level2"
                  />
                </FormField>
                <FormField label="State / region" htmlFor="org-region" optional>
                  <Input
                    id="org-region"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    autoComplete="address-level1"
                  />
                </FormField>
                <FormField label="Postal code" htmlFor="org-postal">
                  <Input
                    id="org-postal"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    autoComplete="postal-code"
                  />
                </FormField>
              </div>
            </FormSection>

            <FormSection
              title="Defaults"
              description="Used for new documents. You can change both later in Preferences."
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="Language" htmlFor="org-language">
                  <LanguagePicker
                    id="org-language"
                    languages={languageOptions}
                    value={languageCode}
                    onValueChange={setLanguageCode}
                  />
                </FormField>
                <FormField label="Currency" htmlFor="org-currency">
                  <CurrencyPicker
                    id="org-currency"
                    currencies={currencyOptions}
                    value={defaultCurrencyId}
                    onValueChange={setDefaultCurrencyId}
                  />
                </FormField>
              </div>
            </FormSection>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setStep("pick-org")}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={!canSubmitReferences}>
                Continue
              </Button>
            </div>
          </form>
        )}
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Step 2 — Plan
  // -------------------------------------------------------------------------

  if (step === "create-plan") {
    const summary = selectedPlan
      ? planPrice(selectedPlan, billingInterval)
      : null;

    return (
      <div className="pb-24">
        <div className="mx-auto max-w-5xl px-4 pt-8 sm:px-6">
          <FlowHeader
            step={2}
            title="Pick a plan"
            description="Starter is free and opens right away. Paid plans start with a trial; you can switch plans at any time."
            onBack={() => setStep("create-details")}
            backLabel="Details"
          />
          <PlanPicker
            billingInterval={billingInterval}
            onBillingIntervalChange={setBillingInterval}
            selectedPlan={selectedPlan}
            onSelectPlan={setSelectedPlan}
          />
        </div>

        <div className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-card/95 shadow-[0_-4px_16px_-8px_rgb(16_24_40/0.12)] backdrop-blur-sm">
          <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-4 sm:px-6">
            <p className="min-w-0 flex-1 truncate text-sm">
              <span className="font-medium text-foreground">
                {orgName.trim() || "New workspace"}
              </span>
              <span className="text-muted-foreground">
                {selectedPlan && summary
                  ? ` · ${planLabel(selectedPlan)}, ${summary.price}${summary.suffix}`
                  : " · choose a plan"}
              </span>
            </p>
            <Button
              type="button"
              onClick={handleCreateOrganization}
              loading={createOrg.isPending}
              disabled={!selectedPlan || createOrg.isPending}
            >
              {selectedPlan && selectedPlan !== "starter"
                ? "Start trial"
                : "Create workspace"}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Default — Pick org
  // -------------------------------------------------------------------------

  const busy = setActive.isPending || resumeCheckout.isPending;

  return (
    <div className="mx-auto max-w-2xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="app-page-title">
            {orgList.length > 0 ? "Your workspaces" : "Set up your business"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {orgList.length > 0
              ? "Each workspace keeps its own customers, documents and team."
              : "Create a workspace to start sending estimates and invoices. Starter is free."}
          </p>
        </div>
        {orgList.length > 0 ? (
          <Button type="button" className="gap-1.5" onClick={handleStartCreate}>
            <Plus />
            New workspace
          </Button>
        ) : null}
      </header>

      {orgList.length > 0 ? (
        <OrgList
          organizations={orgList}
          pendingId={busy ? selectedOrgId : null}
          onOpen={(id) => {
            setSelectedOrgId(id);
            void handleAccessOrganization(id);
          }}
          onResumeBilling={(id) => {
            setSelectedOrgId(id);
            void handleResumeBilling(id);
          }}
          isBusy={busy}
        />
      ) : (
        <div className="rounded-2xl border-2 border-dashed border-border bg-card px-6 py-12 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-primary">
            <Building2 aria-hidden className="h-6 w-6" />
          </span>
          <p className="mt-4 font-semibold text-foreground">
            No workspaces yet
          </p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            It takes about a minute. You can invite your team afterwards.
          </p>
          <Button
            type="button"
            size="lg"
            onClick={handleStartCreate}
            className="mt-6 gap-1.5"
          >
            <Plus />
            Create workspace
          </Button>
        </div>
      )}
    </div>
  );
}
