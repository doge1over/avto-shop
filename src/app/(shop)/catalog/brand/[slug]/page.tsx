import { notFound } from "next/navigation"
import Link from "next/link"
import { brands } from "@/data/brands"
import { ArrowLeft, Car } from "lucide-react"
import type { Metadata } from "next"

interface BrandPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: BrandPageProps): Promise<Metadata> {
  const { slug } = await params
  const brand = brands.find((b) => b.slug === slug)
  if (!brand) return { title: "Марка не найдена" }

  return {
    title: `Запчасти ${brand.name} — Автокейс`,
    description: `Каталог автозапчастей для ${brand.name}. ${brand.models.length} моделей. Оригинальные и аналоговые детали с доставкой.`,
  }
}

export function generateStaticParams() {
  return brands.map((b) => ({ slug: b.slug }))
}

export default async function BrandPage({ params }: BrandPageProps) {
  const { slug } = await params
  const brand = brands.find((b) => b.slug === slug)

  if (!brand) notFound()

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      {/* Хлебные крошки */}
      <div className="mb-6 flex items-center gap-2 text-sm text-[#9E9E9E]">
        <Link href="/" className="transition-colors hover:text-[#C62828]">Главная</Link>
        <span>/</span>
        <Link href="/catalog" className="transition-colors hover:text-[#C62828]">Каталог</Link>
        <span>/</span>
        <span className="text-[#1A1A1A]">{brand.name}</span>
      </div>

      <h1 className="mb-2 text-2xl font-bold text-[#1A1A1A] lg:text-3xl">
        Запчасти {brand.name}
      </h1>
      <p className="mb-8 text-[15px] text-[#5C5C5C]">
        Выберите модель для подбора запчастей — {brand.models.length} моделей
      </p>

      {/* Сетка карточек моделей */}
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {brand.models.map((model) => (
          <Link
            key={model.slug}
            href={`/catalog?brand=${encodeURIComponent(brand.name)}&search=${encodeURIComponent(model.name)}`}
            className="group flex flex-col items-center gap-3 rounded-lg border border-[#E0E0E0] bg-white p-5 text-center transition-all hover:border-[#C62828]/30 hover:shadow-[0_4px_12px_rgba(198,40,40,0.15)]"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#F5F5F5] text-[#9E9E9E] transition-colors group-hover:bg-[#FFEBEE] group-hover:text-[#C62828]">
              <Car className="h-7 w-7" />
            </div>
            <div>
              <p className="text-[15px] font-semibold text-[#1A1A1A] group-hover:text-[#C62828] transition-colors">
                {model.name}
              </p>
              <p className="mt-0.5 text-xs text-[#9E9E9E]">{brand.name}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Ссылка назад */}
      <div className="mt-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-[#5C5C5C] transition-colors hover:text-[#C62828]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Все марки
        </Link>
      </div>
    </div>
  )
}