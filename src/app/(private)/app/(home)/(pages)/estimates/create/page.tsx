import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { CreateEstimateForm } from "./create-form";

export const metadata: Metadata = {
  title: "Create estimate",
  description: "Build a new estimate using your customer and item catalogs.",
};

export default function CreateEstimatePage() {
  return (
    <>
      <PageHeader
        title="Create Estimate"
        description="Build a new estimate using your customer and item catalogs."
      />
      <CreateEstimateForm />
    </>
  );
}
