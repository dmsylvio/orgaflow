import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { EditEstimateForm } from "./edit-form";

export const metadata: Metadata = {
  title: "Edit estimate",
  description: "Update estimate details and line items.",
};

export default function EditEstimatePage() {
  return (
    <>
      <PageHeader
        title="Edit Estimate"
        description="Update estimate details and line items on a dedicated page."
      />
      <EditEstimateForm />
    </>
  );
}
