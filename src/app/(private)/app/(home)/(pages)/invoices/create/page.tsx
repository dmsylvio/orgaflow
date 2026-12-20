import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { CreateInvoiceForm } from "./create-form";

export const metadata: Metadata = {
  title: "Create invoice",
  description: "Build a new invoice using your customer and item catalogs.",
};

export default function CreateInvoicePage() {
  return (
    <>
      <PageHeader
        title="Create Invoice"
        description="Build a new invoice using your customer and item catalogs."
      />
      <CreateInvoiceForm />
    </>
  );
}
