import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { NICHE_LABEL, PageHead, SectionHead, TableSkeleton } from "@/components/admin/ui";
import { NICHE_VALUES } from "@/lib/product-input";
import { TabHeader, TabRow } from "@/components/admin/TabEditor";

export const metadata: Metadata = { title: "Tabs" };

export default function TabsPage() {
  return (
    <>
      <PageHead title="Tabs" />
      <p className="-mt-3 max-w-[70ch] text-sm text-ink-soft">
        As tabs são as categorias de cada secção do site. Uma tab só aparece no site enquanto tiver pelo menos um produto
        publicado, ordenada pelo número de ordem e depois pelo nome. Não é possível apagar uma tab com produtos.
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
      {NICHE_VALUES.map((niche) => {
        const list = tabs.filter((t) => t.niche === niche);
        return (
          <section key={niche}>
            <SectionHead title={NICHE_LABEL[niche]} note={`${list.length} tab${list.length === 1 ? "" : "s"}`} />
            <div className="scroll-x overflow-x-auto">
              <div className="min-w-[640px]">
                <TabHeader />
                {list.map((t) => (
                  <TabRow key={t.id} tab={{ ...t, products: t._count.products }} />
                ))}
                {/* keyed on the suggested order so the add row resets when the list changes */}
                <TabRow key={`new-${next(list)}`} tab={{ niche, name: "", slug: "", sortOrder: next(list) }} />
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}

const next = (list: { sortOrder: number }[]) => Math.max(0, ...list.map((t) => t.sortOrder)) + 1;
