import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { NICHE_LABEL, PageHead, SectionHead, TableSkeleton } from "@/components/admin/ui";
import { TabHeader, TabRow } from "@/components/admin/TabEditor";

export const metadata: Metadata = { title: "Tabs" };

export default function TabsPage() {
  return (
    <>
      <PageHead title="Tabs" />
      <p className="-mt-3 max-w-[70ch] text-sm text-ink-soft">
        Tabs are the categories on each section page. The portal shows a tab only while it has at least one published
        product, ordered by the order number and then by name. A tab with products cannot be deleted.
      </p>
      <Suspense fallback={<TableSkeleton rows={10} />}>
        <TabLists />
      </Suspense>
    </>
  );
}

async function TabLists() {
  await connection();
  const tabs = await prisma.categoryTab.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, niche: true, name: true, slug: true, sortOrder: true, _count: { select: { products: true } } },
  });

  return (
    <div className="max-w-[820px]">
      {(["B2B_SAAS", "WOMENS_WELLNESS"] as const).map((niche) => {
        const list = tabs.filter((t) => t.niche === niche);
        return (
          <section key={niche}>
            <SectionHead title={NICHE_LABEL[niche]} note={`${list.length} tab${list.length === 1 ? "" : "s"}`} />
            <TabHeader />
            {list.map((t) => (
              <TabRow key={t.id} tab={{ ...t, products: t._count.products }} />
            ))}
            {/* keyed on the suggested order so the add row resets when the list changes */}
            <TabRow key={`new-${next(list)}`} tab={{ niche, name: "", slug: "", sortOrder: next(list) }} />
          </section>
        );
      })}
    </div>
  );
}

const next = (list: { sortOrder: number }[]) => Math.max(0, ...list.map((t) => t.sortOrder)) + 1;
