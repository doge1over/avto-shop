import { ProductCard } from "./product-card"

interface ProductGridProps {
  products: Array<{
    id: string
    name: string
    slug: string
    oemNumber: string
    brand: string | null
    images: string[]
    category: { id: string; name: string; slug: string }
    offers: Array<{
      id: string
      retailPrice: number
      quantity: number
      deliveryDays: number
      supplier: { id: string; name: string }
    }>
  }>
}

export function ProductGrid({ products }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="py-12 text-center text-muted-foreground">
        Товары не найдены
      </div>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}
