import { Suspense } from "react"
import { prisma } from "@/lib/prisma"
import { getProducts } from "@/services/product.service"
import { ProductGrid } from "@/components/catalog/product-grid"
import { CatalogFilters } from "@/components/catalog/catalog-filters"
import { Pagination } from "@/components/catalog/pagination"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Каталог автозапчастей — Автокейс",
  description: "Полный каталог автозапчастей с фильтрацией по категории, бренду и автомобилю",
}

async function getFilterData() {
  const [categories, brandsRaw] = await Promise.all([
    prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, slug: true },
    }),
    prisma.product.findMany({
      where: { isActive: true, brand: { not: null } },
      select: { brand: true },
      distinct: ["brand"],
    }),
  ])

  const brands = brandsRaw
    .map((b) => b.brand)
    .filter((b): b is string => b !== null)
    .sort()

  return { categories, brands }
}

interface CatalogPageProps {
  searchParams: Promise<{
    page?: string
    limit?: string
    categoryId?: string
    brand?: string
    sortBy?: string
    modificationId?: string
  }>
}

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const params = await searchParams
  const { categories, brands } = await getFilterData()

  const query = {
    page: Number(params.page) || 1,
    limit: Number(params.limit) || 20,
    categoryId: params.categoryId,
    brand: params.brand,
    sortBy: (params.sortBy as "price_asc" | "price_desc" | "name" | "newest") ?? "newest",
    modificationId: params.modificationId,
  }

  const result = await getProducts(query)

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <h1 className="mb-6 text-2xl font-bold">Каталог автозапчастей</h1>

      <div className="flex gap-6">
        {/* Фильтры — боковая панель */}
        <aside className="hidden w-60 shrink-0 lg:block">
          <Suspense>
            <CatalogFilters categories={categories} brands={brands} />
          </Suspense>
        </aside>

        {/* Товары */}
        <div className="flex-1">
          <div className="mb-4 text-sm text-muted-foreground">
            Найдено: {result.total} товаров
          </div>

          <ProductGrid products={result.items} />

          <Suspense>
            <Pagination page={result.page} totalPages={result.totalPages} />
          </Suspense>
        </div>
      </div>
    </div>
  )
}
