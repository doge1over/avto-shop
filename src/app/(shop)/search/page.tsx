import Link from "next/link"
import { searchProducts } from "@/services/search.service"
import { Badge } from "@/components/ui/badge"
import { Package } from "lucide-react"
import type { Metadata } from "next"

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>
}

export async function generateMetadata({ searchParams }: SearchPageProps): Promise<Metadata> {
  const { q } = await searchParams
  return {
    title: q ? `Поиск: ${q} — Автокейс` : "Поиск — Автокейс",
  }
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q } = await searchParams

  if (!q) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 text-center">
        <h1 className="mb-4 text-2xl font-bold">Поиск</h1>
        <p className="text-muted-foreground">Введите запрос для поиска автозапчастей</p>
      </div>
    )
  }

  const result = await searchProducts(q, { limit: 50 })

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <h1 className="mb-2 text-2xl font-bold">Результаты поиска</h1>
      <p className="mb-6 text-sm text-muted-foreground">
        По запросу &laquo;{q}&raquo; найдено: {result.estimatedTotalHits} ({result.processingTimeMs} мс)
      </p>

      {result.hits.length > 0 ? (
        <div className="space-y-3">
          {result.hits.map((hit) => {
            const h = hit as Record<string, string | string[]>
            return (
              <Link
                key={h.id as string}
                href={`/catalog/${h.slug}`}
                className="flex items-center gap-4 rounded-lg border p-4 transition-colors hover:bg-gray-50"
              >
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded bg-gray-100">
                  {(h.images as string[])?.length > 0 ? (
                    <img
                      src={(h.images as string[])[0]}
                      alt={h.name as string}
                      className="h-full w-full rounded object-contain"
                    />
                  ) : (
                    <Package className="h-6 w-6 text-gray-300" />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-medium">{h.name as string}</h3>
                  <p className="text-sm text-muted-foreground">
                    OEM: <span className="font-mono">{h.oemNumber as string}</span>
                  </p>
                </div>
                <div className="flex gap-2">
                  {h.brand && <Badge variant="secondary">{h.brand as string}</Badge>}
                  {h.categoryName && <Badge variant="outline">{h.categoryName as string}</Badge>}
                </div>
              </Link>
            )
          })}
        </div>
      ) : (
        <p className="py-8 text-center text-muted-foreground">
          Ничего не найдено. Попробуйте другой запрос.
        </p>
      )}
    </div>
  )
}
