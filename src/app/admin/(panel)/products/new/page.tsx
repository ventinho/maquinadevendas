import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/ProductForm";
import { PageHead, TableSkeleton } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Novo produto" };

const EMPTY_PRODUCT = {
  niche: "B2B_SAAS", tabId: "", status: "DRAFT", title: "", slug: "", summary: "", bestFor: "", imageUrl: "", priceLabel: "", specs: "", pros: "", cons: "",
  affiliateUrl: "", network: "PartnerStack", payoutMethod: "PAYPAL", commissionRate: "0",
  utmSource: "plainspecx", utmMedium: "tab_comparison", utmCampaign: "",
};

export default function NewProduct() {
  return (
    <>
      <PageHead title="Novo produto" />
      <Suspense fallback={<TableSkeleton />}>
        <Form />
      </Suspense>
    </>
  );
}

async function Form() {
  await connection();
  const tabs = await prisma.categoryTab.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { id: true, name: true, niche: true } });
  return <ProductForm tabs={tabs} initial={EMPTY_PRODUCT} />;
}
