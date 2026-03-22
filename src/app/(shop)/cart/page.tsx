"use client"

import Link from "next/link"
import { useCart, type CartItem } from "@/hooks/useCart"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { ShoppingCart, Trash2, Minus, Plus, Package, ArrowRight, ArrowLeft } from "lucide-react"
import { formatPrice } from "@/lib/utils"
import { cn } from "@/lib/utils"

export default function CartPage() {
  const {
    items,
    itemCount,
    totalAmount,
    loading,
    error,
    isAuthenticated,
    updateQuantity,
    removeItem,
  } = useCart()

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold">Корзина</h1>
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <ShoppingCart className="mx-auto mb-4 h-16 w-16 text-muted-foreground" />
        <h1 className="mb-2 text-2xl font-bold">Корзина</h1>
        <p className="mb-6 text-muted-foreground">
          Войдите в аккаунт, чтобы просматривать и управлять корзиной
        </p>
        <div className="flex justify-center gap-3">
          <Link href="/login" className={cn(buttonVariants({ variant: "outline" }))}>Войти</Link>
          <Link href="/register" className={cn(buttonVariants())}>Зарегистрироваться</Link>
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <ShoppingCart className="mx-auto mb-4 h-16 w-16 text-muted-foreground" />
        <h1 className="mb-2 text-2xl font-bold">Корзина пуста</h1>
        <p className="mb-6 text-muted-foreground">
          Добавьте товары из каталога
        </p>
        <Link href="/catalog" className={cn(buttonVariants(), "gap-2")}>
          <ArrowLeft className="h-4 w-4" />
          Перейти в каталог
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-1 text-2xl font-bold">Корзина</h1>
      <p className="mb-6 text-sm text-muted-foreground">
        {itemCount} {itemCount === 1 ? "товар" : itemCount < 5 ? "товара" : "товаров"}
      </p>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Список товаров */}
        <div className="space-y-3 lg:col-span-2">
          {items.map((item) => (
            <CartItemCard
              key={item.id}
              item={item}
              onUpdateQuantity={updateQuantity}
              onRemove={removeItem}
            />
          ))}
        </div>

        {/* Итого */}
        <div>
          <Card className="sticky top-32">
            <CardContent className="p-5">
              <h2 className="mb-4 text-lg font-bold">Итого</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Товары ({itemCount})</span>
                  <span className="font-medium">{formatPrice(totalAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Доставка</span>
                  <span className="text-sm text-muted-foreground">Рассчитывается при оформлении</span>
                </div>
              </div>
              <Separator className="my-4" />
              <div className="flex justify-between text-lg font-bold">
                <span>К оплате</span>
                <span className="text-primary">{formatPrice(totalAmount)}</span>
              </div>
              <Link href="/checkout" className={cn(buttonVariants({ size: "lg" }), "mt-4 w-full gap-2")}>
                Оформить заказ
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/catalog" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "mt-2 w-full")}>
                Продолжить покупки
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function CartItemCard({
  item,
  onUpdateQuantity,
  onRemove,
}: {
  item: CartItem
  onUpdateQuantity: (itemId: string, quantity: number) => void
  onRemove: (itemId: string) => void
}) {
  return (
    <Card>
      <CardContent className="flex gap-4 p-4">
        {/* Изображение */}
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-gray-50">
          {item.product.images.length > 0 ? (
            <img
              src={item.product.images[0]}
              alt={item.product.name}
              className="h-full w-full rounded-lg object-contain"
            />
          ) : (
            <Package className="h-8 w-8 text-gray-300" />
          )}
        </div>

        {/* Инфо */}
        <div className="flex flex-1 flex-col justify-between min-w-0">
          <div>
            <Link
              href={`/catalog/${item.product.slug}`}
              className="text-sm font-semibold transition-colors hover:text-primary line-clamp-2"
            >
              {item.product.name}
            </Link>
            <p className="mt-0.5 text-xs text-muted-foreground">
              OEM: {item.product.oemNumber}
              {item.offer?.supplierName && ` • ${item.offer.supplierName}`}
            </p>
          </div>

          <div className="mt-2 flex items-center justify-between">
            {/* Количество */}
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7"
                onClick={() => {
                  if (item.quantity > 1) {
                    onUpdateQuantity(item.id, item.quantity - 1)
                  }
                }}
                disabled={item.quantity <= 1}
              >
                <Minus className="h-3 w-3" />
              </Button>
              <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7"
                onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
              >
                <Plus className="h-3 w-3" />
              </Button>
            </div>

            <div className="flex items-center gap-3">
              {/* Цена */}
              {item.offer && (
                <span className="text-base font-bold text-primary">
                  {formatPrice(item.offer.retailPrice * item.quantity)}
                </span>
              )}

              {/* Удалить */}
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-red-500"
                onClick={() => onRemove(item.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}