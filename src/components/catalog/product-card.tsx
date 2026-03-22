import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatPrice } from "@/lib/utils"
import { Package, ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"

interface Offer {
  id: string
  retailPrice: number
  quantity: number
  deliveryDays: number
  supplier: { id: string; name: string }
}

interface ProductCardProps {
  product: {
    id: string
    name: string
    slug: string
    oemNumber: string
    brand: string | null
    images: string[]
    category: { id: string; name: string; slug: string }
    offers: Offer[]
  }
}

export function ProductCard({ product }: ProductCardProps) {
  const minPrice = product.offers[0]?.retailPrice
  const inStock = product.offers.some((o) => o.quantity > 0)

  return (
    <Link href={`/catalog/${product.slug}`}>
      <Card className="group h-full transition-all hover:shadow-lg hover:border-primary/30">
        <CardContent className="p-4">
          {/* Изображение */}
          <div className="mb-4 flex h-40 items-center justify-center rounded-xl bg-gray-50 transition-colors group-hover:bg-primary/5">
            {product.images.length > 0 ? (
              <img
                src={product.images[0]}
                alt={product.name}
                className="h-full w-full rounded-xl object-contain"
              />
            ) : (
              <Package className="h-10 w-10 text-gray-300" />
            )}
          </div>

          {/* Бренд и наличие */}
          <div className="mb-2 flex items-center gap-2">
            {product.brand && (
              <Badge variant="secondary" className="text-xs font-medium">{product.brand}</Badge>
            )}
            {inStock && (
              <Badge className="bg-green-50 text-green-700 hover:bg-green-50 border-green-200 text-xs">
                В наличии
              </Badge>
            )}
          </div>

          {/* Название */}
          <h3 className="mb-1 line-clamp-2 text-sm font-semibold leading-snug group-hover:text-primary transition-colors">
            {product.name}
          </h3>

          {/* OEM */}
          <p className="mb-4 font-mono text-xs text-muted-foreground">{product.oemNumber}</p>

          {/* Цена и кнопка */}
          <div className="flex items-center justify-between">
            {minPrice ? (
              <span className="text-xl font-bold text-primary">
                {formatPrice(minPrice)}
              </span>
            ) : (
              <span className="text-sm text-muted-foreground">Нет в наличии</span>
            )}
            {minPrice && (
              <Button size="icon" variant="secondary" className="h-9 w-9 rounded-lg">
                <ShoppingCart className="h-4 w-4" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
