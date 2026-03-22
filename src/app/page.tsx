import Link from "next/link"
import { prisma } from "@/lib/prisma"
import { Card, CardContent } from "@/components/ui/card"
import {
  ArrowRight, Truck, Shield, Clock, Headphones,
  Cog, Disc3, Wind, Zap, Layers, Box,
} from "lucide-react"
import { formatPrice, cn } from "@/lib/utils"
import { BrandsCatalog } from "@/components/catalog/brands-catalog"
import { VinRequestForm } from "@/components/catalog/vin-request-form"
import { AddToCartButton } from "@/components/catalog/add-to-cart-button"

const categoryIcons: Record<string, React.ReactNode> = {
  "dvigatel": <Cog className="h-8 w-8" />,
  "tormoznaya-sistema": <Disc3 className="h-8 w-8" />,
  "podveska": <Layers className="h-8 w-8" />,
  "filtry": <Wind className="h-8 w-8" />,
  "elektrika": <Zap className="h-8 w-8" />,
  "kuzov": <Box className="h-8 w-8" />,
}

const categoryBgs: Record<string, string> = {
  "dvigatel": "from-orange-500/10 to-orange-500/5",
  "tormoznaya-sistema": "from-red-500/10 to-red-500/5",
  "podveska": "from-blue-500/10 to-blue-500/5",
  "filtry": "from-green-500/10 to-green-500/5",
  "elektrika": "from-yellow-500/10 to-yellow-500/5",
  "kuzov": "from-slate-500/10 to-slate-500/5",
}

async function getCategories() {
  return prisma.category.findMany({
    where: { parentId: null },
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: true } } },
  })
}

async function getPopularProducts() {
  return prisma.product.findMany({
    where: { isActive: true },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      offers: {
        where: { quantity: { gt: 0 } },
        orderBy: { retailPrice: "asc" },
        take: 1,
        include: { supplier: { select: { id: true, name: true } } },
      },
    },
    take: 8,
  })
}

export default async function HomePage() {
  const [categories, popularProducts] = await Promise.all([
    getCategories(),
    getPopularProducts(),
  ])

  return (
    <div>
      {/* 1. Каталоги марок — аккордеон-табы */}
      <BrandsCatalog />

      {/* 2. Баннер-промо */}
      <section className="bg-[var(--color-bg,#fff)]">
        <div className="mx-auto max-w-7xl px-4 py-4">
          <Link
            href="/catalog"
            className="group relative block overflow-hidden rounded-lg bg-gradient-to-r from-[#C62828] to-[#D32F2F] p-6 sm:p-8 transition-shadow hover:shadow-[0_4px_16px_rgba(198,40,40,0.3)]"
          >
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAwIDEwIEwgNDAgMTAgTSAxMCAwIEwgMTAgNDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjA1KSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-50" />
            <div className="relative flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wider text-white/70">Специальное предложение</p>
                <p className="mt-1 text-xl font-bold text-white sm:text-2xl">
                  Скидка 10% на первый заказ
                </p>
                <p className="mt-1 text-sm text-white/80">Промокод: <span className="font-mono font-bold text-white">АВТО10</span></p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-white/20 px-4 py-2 text-sm font-semibold text-white backdrop-blur-sm transition-colors group-hover:bg-white/30">
                Перейти в каталог
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* 3. Преимущества — 4 карточки */}
      <section className="border-y border-[#F0F0F0] bg-[#F5F5F5] py-10 lg:py-12">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: <Truck className="h-6 w-6" />,
                title: "Быстрая доставка",
                desc: "Отправка в день заказа. По всей России от 1 дня.",
              },
              {
                icon: <Shield className="h-6 w-6" />,
                title: "Гарантия качества",
                desc: "Оригиналы и сертифицированные аналоги.",
              },
              {
                icon: <Clock className="h-6 w-6" />,
                title: "Актуальные цены",
                desc: "Обновление цен и наличия каждые 15 минут.",
              },
              {
                icon: <Headphones className="h-6 w-6" />,
                title: "Поддержка 24/7",
                desc: "Менеджеры помогут подобрать нужную деталь.",
              },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-4 rounded-lg bg-white border border-[#E0E0E0] p-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#FFEBEE] text-[#C62828]">
                  {item.icon}
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-[#1A1A1A]">{item.title}</h3>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-[#5C5C5C]">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Категории товаров — плитки с фоном */}
      <section className="py-10 lg:py-14">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="text-[22px] font-bold text-[#1A1A1A] lg:text-[26px]">Категории товаров</h2>
            <Link
              href="/catalog"
              className="hidden items-center gap-1 text-sm font-medium text-[#C62828] transition-colors hover:text-[#D32F2F] sm:flex"
            >
              Все категории <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid gap-3 grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <Link key={cat.id} href={`/catalog?categoryId=${cat.id}`}>
                <div className={cn(
                  "group relative flex flex-col items-center justify-center gap-3 rounded-lg border border-[#E0E0E0] bg-gradient-to-b p-6 sm:p-8 text-center transition-all hover:border-[#C62828]/30 hover:shadow-[0_4px_12px_rgba(198,40,40,0.15)]",
                  categoryBgs[cat.slug] ?? "from-gray-500/10 to-gray-500/5"
                )}>
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white/80 text-[#C62828] shadow-sm transition-colors group-hover:bg-[#C62828] group-hover:text-white">
                    {categoryIcons[cat.slug] ?? <Cog className="h-8 w-8" />}
                  </div>
                  <div>
                    <h3 className="text-[15px] font-semibold text-[#1A1A1A]">{cat.name}</h3>
                    <p className="mt-0.5 text-xs text-[#9E9E9E]">{cat._count.products} товаров</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <Link
            href="/catalog"
            className="mt-4 flex items-center justify-center gap-1 text-sm font-medium text-[#C62828] sm:hidden"
          >
            Все категории <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* 5. VIN-запрос */}
      <VinRequestForm />

      {/* 6. Популярные товары */}
      {popularProducts.length > 0 && (
        <section className="py-10 lg:py-14">
          <div className="mx-auto max-w-7xl px-4">
            <div className="mb-6 flex items-end justify-between">
              <h2 className="text-[22px] font-bold text-[#1A1A1A] lg:text-[26px]">Популярные товары</h2>
              <Link
                href="/catalog"
                className="flex items-center gap-1 text-sm font-medium text-[#C62828] transition-colors hover:text-[#D32F2F]"
              >
                Смотреть все <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
              {popularProducts.map((product) => {
                const offer = product.offers[0]
                return (
                  <Card
                    key={product.id}
                    className="group overflow-hidden border-[#E0E0E0] transition-all hover:border-[#C62828]/30 hover:shadow-[0_4px_12px_rgba(198,40,40,0.15)]"
                  >
                    <CardContent className="p-0">
                      {/* Изображение */}
                      <Link href={`/catalog/${product.slug}`}>
                        <div className="flex h-40 items-center justify-center bg-[#F5F5F5] p-4 transition-colors group-hover:bg-[#FFEBEE]/50">
                          {product.images.length > 0 ? (
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className="max-h-full object-contain"
                            />
                          ) : (
                            <Box className="h-12 w-12 text-[#E0E0E0]" />
                          )}
                        </div>
                      </Link>

                      {/* Инфо */}
                      <div className="p-4">
                        <Link href={`/catalog/${product.slug}`}>
                          <h3 className="mb-1 line-clamp-2 text-[15px] font-medium leading-snug text-[#1A1A1A] transition-colors group-hover:text-[#C62828]">
                            {product.name}
                          </h3>
                        </Link>

                        {/* Свойства */}
                        <div className="mb-3 space-y-0.5 text-[13px]">
                          {product.brand && (
                            <div className="flex justify-between">
                              <span className="text-[#9E9E9E]">Бренд</span>
                              <span className="font-medium text-[#5C5C5C]">{product.brand}</span>
                            </div>
                          )}
                          <div className="flex justify-between">
                            <span className="text-[#9E9E9E]">Артикул</span>
                            <span className="font-mono text-[#5C5C5C]">{product.oemNumber}</span>
                          </div>
                          {offer && (
                            <div className="flex justify-between">
                              <span className="text-[#9E9E9E]">Наличие</span>
                              <span className="flex items-center gap-1 text-[#2E7D32]">
                                <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#2E7D32]" />
                                {offer.quantity} шт.
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Цена + кнопка */}
                        <div className="flex items-center justify-between gap-2">
                          {offer ? (
                            <span className="text-xl font-bold text-[#C62828]">
                              {formatPrice(offer.retailPrice)}
                            </span>
                          ) : (
                            <span className="text-sm text-[#9E9E9E]">Нет в наличии</span>
                          )}
                          {offer && (
                            <AddToCartButton
                              productId={product.id}
                              supplierId={offer.supplier.id}
                              size="sm"
                            />
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* 7. Новости */}
      <section className="border-t border-[#F0F0F0] bg-[#F5F5F5] py-10 lg:py-14">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="text-[22px] font-bold text-[#1A1A1A] lg:text-[26px]">Новости</h2>
            <Link
              href="/catalog"
              className="flex items-center gap-1 text-sm font-medium text-[#C62828] transition-colors hover:text-[#D32F2F]"
            >
              Все новости <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            {/* Крупная карточка */}
            <div className="lg:col-span-1">
              <div className="group overflow-hidden rounded-lg border border-[#E0E0E0] bg-white transition-all hover:shadow-md">
                <div className="flex h-48 items-center justify-center bg-gradient-to-br from-[#C62828]/10 to-[#C62828]/5">
                  <Truck className="h-16 w-16 text-[#C62828]/30" />
                </div>
                <div className="p-5">
                  <p className="mb-2 text-xs font-medium text-[#9E9E9E]">15 марта 2026</p>
                  <h3 className="mb-2 text-lg font-semibold text-[#1A1A1A] group-hover:text-[#C62828] transition-colors">
                    Расширение ассортимента запчастей Toyota и Hyundai
                  </h3>
                  <p className="text-[13px] leading-relaxed text-[#5C5C5C]">
                    Добавлено более 5 000 новых позиций для популярных моделей. Оригинальные и аналоговые детали.
                  </p>
                </div>
              </div>
            </div>

            {/* 2 малые карточки */}
            <div className="space-y-4 lg:col-span-2">
              <div className="group flex gap-4 overflow-hidden rounded-lg border border-[#E0E0E0] bg-white p-4 transition-all hover:shadow-md">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-[#F5F5F5]">
                  <Shield className="h-8 w-8 text-[#C62828]/30" />
                </div>
                <div>
                  <p className="mb-1 text-xs font-medium text-[#9E9E9E]">10 марта 2026</p>
                  <h3 className="mb-1 text-[15px] font-semibold text-[#1A1A1A] group-hover:text-[#C62828] transition-colors">
                    Новая программа гарантии на все товары
                  </h3>
                  <p className="line-clamp-2 text-[13px] leading-relaxed text-[#5C5C5C]">
                    Увеличили гарантийный срок до 24 месяцев на все оригинальные запчасти.
                  </p>
                </div>
              </div>
              <div className="group flex gap-4 overflow-hidden rounded-lg border border-[#E0E0E0] bg-white p-4 transition-all hover:shadow-md">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-[#F5F5F5]">
                  <Clock className="h-8 w-8 text-[#C62828]/30" />
                </div>
                <div>
                  <p className="mb-1 text-xs font-medium text-[#9E9E9E]">5 марта 2026</p>
                  <h3 className="mb-1 text-[15px] font-semibold text-[#1A1A1A] group-hover:text-[#C62828] transition-colors">
                    Бесплатная доставка от 5 000 руб.
                  </h3>
                  <p className="line-clamp-2 text-[13px] leading-relaxed text-[#5C5C5C]">
                    Акция на бесплатную доставку при заказе от 5 000 руб. по Москве и области.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Контакты + карта */}
      <section className="py-10 lg:py-14">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="mb-6 text-[22px] font-bold text-[#1A1A1A] lg:text-[26px]">Контакты</h2>
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Инфо */}
            <div className="space-y-5">
              <div className="rounded-lg border border-[#E0E0E0] bg-white p-5">
                <h3 className="mb-3 text-lg font-semibold text-[#1A1A1A]">Автокейс — интернет-магазин автозапчастей</h3>
                <div className="space-y-3 text-[15px]">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 text-[#9E9E9E]">Адрес:</span>
                    <span className="text-[#1A1A1A]">г. Москва, ул. Автомобильная, д. 42</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 text-[#9E9E9E]">Телефон:</span>
                    <a href="tel:+78001234567" className="font-semibold text-[#1A1A1A] hover:text-[#C62828]">
                      +7 (800) 123-45-67
                    </a>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 text-[#9E9E9E]">Email:</span>
                    <a href="mailto:info@autocase.ru" className="text-[#C62828] hover:underline">
                      info@autocase.ru
                    </a>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 text-[#9E9E9E]">Режим:</span>
                    <span className="text-[#1A1A1A]">Пн-Пт: 9:00 — 20:00, Сб: 10:00 — 18:00</span>
                  </div>
                </div>
              </div>
              <div className="rounded-lg border border-[#E0E0E0] bg-[#FFEBEE] p-5">
                <p className="text-[15px] font-medium text-[#C62828]">
                  Принимаем заявки онлайн круглосуточно. Обработка заказов — в рабочее время.
                </p>
              </div>
            </div>
            {/* Карта-заглушка */}
            <div className="overflow-hidden rounded-lg border border-[#E0E0E0] bg-[#F5F5F5]">
              <div className="flex h-full min-h-[280px] items-center justify-center text-[#9E9E9E]">
                <div className="text-center">
                  <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#E0E0E0]">
                    <svg className="h-6 w-6 text-[#9E9E9E]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <p className="text-sm">Яндекс.Карта будет здесь</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. SEO-текст */}
      <section className="border-t border-[#F0F0F0] bg-[#F5F5F5] py-8 lg:py-10">
        <div className="mx-auto max-w-7xl px-4">
          <div className="max-w-3xl text-[13px] leading-relaxed text-[#9E9E9E]">
            <h2 className="mb-3 text-[15px] font-semibold text-[#5C5C5C]">
              Интернет-магазин автозапчастей Автокейс
            </h2>
            <p className="mb-2">
              Автокейс — это интернет-магазин автозапчастей с широким ассортиментом оригинальных и аналоговых деталей
              для легковых автомобилей. Мы работаем с проверенными поставщиками и предлагаем конкурентные цены
              на запчасти для Toyota, Hyundai, Kia, Volkswagen, Lada и других марок.
            </p>
            <p className="mb-2">
              У нас вы можете подобрать деталь по марке и модели автомобиля, найти запчасть по OEM-номеру
              или артикулу, а также отправить VIN-запрос для точного подбора менеджером.
              Доставка по всей России — от 1 рабочего дня.
            </p>
            <p>
              Купить автозапчасти в Москве с доставкой. Масляные фильтры, воздушные фильтры, тормозные колодки,
              тормозные диски, амортизаторы, детали двигателя, электрика и кузовные элементы — всё в одном месте.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}