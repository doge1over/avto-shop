"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"

interface Category {
  id: string
  name: string
  slug: string
}

interface CatalogFiltersProps {
  categories: Category[]
  brands: string[]
}

export function CatalogFilters({ categories, brands }: CatalogFiltersProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const currentCategory = searchParams.get("categoryId") ?? ""
  const currentBrand = searchParams.get("brand") ?? ""
  const currentSort = searchParams.get("sortBy") ?? "newest"

  function updateFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value) {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    params.set("page", "1")
    router.push(`/catalog?${params.toString()}`)
  }

  function clearFilters() {
    router.push("/catalog")
  }

  const hasFilters = currentCategory || currentBrand

  return (
    <div className="space-y-4">
      {/* Категории */}
      <div>
        <h3 className="mb-2 text-sm font-semibold">Категория</h3>
        <div className="space-y-1">
          <button
            className={`block w-full rounded px-2 py-1 text-left text-sm ${!currentCategory ? "bg-primary/10 font-medium text-primary" : "hover:bg-gray-100"}`}
            onClick={() => updateFilter("categoryId", "")}
          >
            Все категории
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              className={`block w-full rounded px-2 py-1 text-left text-sm ${currentCategory === cat.id ? "bg-primary/10 font-medium text-primary" : "hover:bg-gray-100"}`}
              onClick={() => updateFilter("categoryId", cat.id)}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Бренды */}
      <div>
        <h3 className="mb-2 text-sm font-semibold">Бренд</h3>
        <div className="space-y-1">
          <button
            className={`block w-full rounded px-2 py-1 text-left text-sm ${!currentBrand ? "bg-primary/10 font-medium text-primary" : "hover:bg-gray-100"}`}
            onClick={() => updateFilter("brand", "")}
          >
            Все бренды
          </button>
          {brands.map((brand) => (
            <button
              key={brand}
              className={`block w-full rounded px-2 py-1 text-left text-sm ${currentBrand === brand ? "bg-primary/10 font-medium text-primary" : "hover:bg-gray-100"}`}
              onClick={() => updateFilter("brand", brand)}
            >
              {brand}
            </button>
          ))}
        </div>
      </div>

      {/* Сортировка */}
      <div>
        <h3 className="mb-2 text-sm font-semibold">Сортировка</h3>
        <select
          className="w-full rounded-md border px-3 py-2 text-sm"
          value={currentSort}
          onChange={(e) => updateFilter("sortBy", e.target.value)}
        >
          <option value="newest">Новинки</option>
          <option value="price_asc">Цена: по возрастанию</option>
          <option value="price_desc">Цена: по убыванию</option>
          <option value="name">По названию</option>
        </select>
      </div>

      {hasFilters && (
        <Button variant="outline" size="sm" onClick={clearFilters} className="w-full">
          Сбросить фильтры
        </Button>
      )}
    </div>
  )
}
