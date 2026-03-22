import { notFound } from "next/navigation"
import Link from "next/link"
import { getProductBySlug } from "@/services/product.service"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Package, Truck, ArrowLeft, Car } from "lucide-react"
import { formatPrice } from "@/lib/utils"
import { AddToCartButton } from "@/components/catalog/add-to-cart-button"
import type { Metadata } from "next"

interface ProductPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) return { title: "Товар не найден" }

  return {
    title: `${product.name} — Автокейс`,
    description: product.description ?? `Купить ${product.name} (OEM: ${product.oemNumber})`,
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params
  const product = await getProductBySlug(slug)

  if (!product) notFound()

  const minPrice = product.offers[0]?.retailPrice

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      {/* Хлебные крошки */}
      <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/catalog" className="flex items-center gap-1 transition-colors hover:text-primary">
          <ArrowLeft className="h-3 w-3" /> Каталог
        </Link>
        <span>/</span>
        <Link href={`/catalog?categoryId=${product.category.id}`} className="transition-colors hover:text-primary">
          {product.category.name}
        </Link>
      </div>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Изображение */}
        <div className="flex items-center justify-center rounded-2xl bg-gray-50 p-12">
          {product.images.length > 0 ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="max-h-96 object-contain"
            />
          ) : (
            <Package className="h-28 w-28 text-gray-300" />
          )}
        </div>

        {/* Информация */}
        <div>
          <div className="mb-4 flex gap-2">
            {product.brand && <Badge variant="secondary" className="font-medium">{product.brand}</Badge>}
            <Badge variant="outline">{product.category.name}</Badge>
          </div>

          <h1 className="mb-3 text-2xl font-bold lg:text-3xl">{product.name}</h1>

          <div className="mb-4 flex items-center gap-4">
            <span className="text-sm text-muted-foreground">
              OEM: <span className="font-mono font-semibold text-foreground">{product.oemNumber}</span>
            </span>
          </div>

          {/* Цена */}
          {minPrice && (
            <div className="mb-6 rounded-xl bg-primary/5 border border-primary/10 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Цена от</p>
                  <p className="text-3xl font-bold text-primary">{formatPrice(minPrice)}</p>
                </div>
                {product.offers[0] && (
                  <AddToCartButton
                    productId={product.id}
                    supplierId={product.offers[0].supplier.id}
                    size="lg"
                    className="shadow-lg shadow-primary/20"
                  />
                )}
              </div>
            </div>
          )}

          {product.crossNumbers.length > 0 && (
            <div className="mb-4">
              <p className="mb-2 text-sm font-semibold">Кросс-номера</p>
              <div className="flex flex-wrap gap-1.5">
                {product.crossNumbers.map((cn) => (
                  <Badge key={cn} variant="outline" className="font-mono text-xs">{cn}</Badge>
                ))}
              </div>
            </div>
          )}

          {product.description && (
            <div className="mb-4">
              <p className="mb-2 text-sm font-semibold">Описание</p>
              <p className="text-sm leading-relaxed text-muted-foreground">{product.description}</p>
            </div>
          )}

          {product.weight && (
            <p className="text-sm text-muted-foreground">Вес: {product.weight} кг</p>
          )}
        </div>
      </div>

      {/* Офферы */}
      {product.offers.length > 0 && (
        <div className="mt-10">
          <Separator className="mb-8" />
          <h2 className="mb-4 text-xl font-bold">Предложения от поставщиков</h2>
          <div className="space-y-3">
            {product.offers.map((offer, i) => (
              <Card key={offer.id} className={i === 0 ? "border-primary/30 shadow-sm" : ""}>
                <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold">{offer.supplier.name}</p>
                      {i === 0 && <Badge className="bg-primary/10 text-primary hover:bg-primary/10 text-xs">Лучшая цена</Badge>}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Truck className="h-3.5 w-3.5" />
                        {offer.deliveryDays === 0 ? "Сегодня" : `${offer.deliveryDays} дн.`}
                      </span>
                      <span>В наличии: {offer.quantity} шт.</span>
                      {offer.warehouse && <span>Склад: {offer.warehouse}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-2xl font-bold text-primary">
                      {formatPrice(offer.retailPrice)}
                    </span>
                    <AddToCartButton
                      productId={product.id}
                      supplierId={offer.supplier.id}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Совместимость */}
      {product.vehicles.length > 0 && (
        <div className="mt-10">
          <Separator className="mb-8" />
          <h2 className="mb-4 flex items-center gap-2 text-xl font-bold">
            <Car className="h-5 w-5 text-primary" />
            Совместимые автомобили
          </h2>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {product.vehicles.map((pv) => {
              const mod = pv.modification
              const yr = mod.year
              const mdl = yr.model
              const mk = mdl.make
              return (
                <div
                  key={pv.id}
                  className="flex items-center gap-3 rounded-xl border px-4 py-3 text-sm transition-colors hover:bg-gray-50"
                >
                  <Car className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <div>
                    <span className="font-medium">{mk.name} {mdl.name}</span>{" "}
                    <span className="text-muted-foreground">{yr.year}</span>
                    <p className="text-xs text-muted-foreground">{mod.name}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
