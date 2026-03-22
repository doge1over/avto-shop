"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useCart } from "@/hooks/useCart"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { ArrowLeft, Package, MapPin, Truck, Building2, CheckCircle2 } from "lucide-react"
import { formatPrice, cn } from "@/lib/utils"

type DeliveryMethod = "PICKUP" | "COURIER" | "TRANSPORT_COMPANY"

const deliveryOptions: { value: DeliveryMethod; label: string; icon: React.ReactNode; price: number; description: string }[] = [
  { value: "PICKUP", label: "Самовывоз", icon: <MapPin className="h-5 w-5" />, price: 0, description: "Бесплатно, г. Москва" },
  { value: "COURIER", label: "Курьер", icon: <Truck className="h-5 w-5" />, price: 50000, description: "1-2 дня, по Москве" },
  { value: "TRANSPORT_COMPANY", label: "Транспортная компания", icon: <Building2 className="h-5 w-5" />, price: 80000, description: "3-7 дней, по России" },
]

export default function CheckoutPage() {
  const router = useRouter()
  const { items, totalAmount, loading, isAuthenticated } = useCart()
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    deliveryMethod: "PICKUP" as DeliveryMethod,
    deliveryAddress: "",
    comment: "",
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  const deliveryCost = deliveryOptions.find((d) => d.value === form.deliveryMethod)?.price ?? 0
  const grandTotal = totalAmount + deliveryCost

  function validate(): boolean {
    const e: Record<string, string> = {}
    if (form.customerName.trim().length < 2) e.customerName = "Минимум 2 символа"
    if (form.customerPhone.trim().length < 10) e.customerPhone = "Введите номер телефона"
    if (!form.customerEmail.includes("@")) e.customerEmail = "Введите корректный email"
    if (form.deliveryMethod !== "PICKUP" && form.deliveryAddress.trim().length < 5)
      e.deliveryAddress = "Укажите адрес доставки"
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return

    setSubmitting(true)
    setSubmitError(null)

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      const data = await res.json()

      if (data.success) {
        // Если есть ссылка на оплату — редирект на ЮKassa
        if (data.data.paymentUrl) {
          window.location.href = data.data.paymentUrl
        } else {
          router.push(`/checkout/success?order=${data.data.orderNumber}`)
        }
      } else {
        setSubmitError(data.error)
      }
    } catch {
      setSubmitError("Произошла ошибка, попробуйте снова")
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <Skeleton className="mb-6 h-8 w-48" />
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-96 lg:col-span-2" />
          <Skeleton className="h-64" />
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    router.push("/login")
    return null
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <Package className="mx-auto mb-4 h-16 w-16 text-muted-foreground" />
        <h1 className="mb-2 text-2xl font-bold">Корзина пуста</h1>
        <p className="mb-6 text-muted-foreground">Добавьте товары перед оформлением</p>
        <Link href="/catalog" className={cn(buttonVariants())}>Перейти в каталог</Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Link
        href="/cart"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3 w-3" /> Вернуться в корзину
      </Link>

      <h1 className="mb-6 text-2xl font-bold">Оформление заказа</h1>

      {submitError && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {submitError}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Форма */}
          <div className="space-y-6 lg:col-span-2">
            {/* Контактные данные */}
            <Card>
              <CardContent className="p-5">
                <h2 className="mb-4 text-lg font-bold">Контактные данные</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="customerName">Имя *</Label>
                    <Input
                      id="customerName"
                      value={form.customerName}
                      onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                      placeholder="Иван Иванов"
                      className="mt-1"
                    />
                    {errors.customerName && (
                      <p className="mt-1 text-xs text-red-500">{errors.customerName}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="customerPhone">Телефон *</Label>
                    <Input
                      id="customerPhone"
                      type="tel"
                      value={form.customerPhone}
                      onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                      placeholder="+7 (999) 123-45-67"
                      className="mt-1"
                    />
                    {errors.customerPhone && (
                      <p className="mt-1 text-xs text-red-500">{errors.customerPhone}</p>
                    )}
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="customerEmail">Email *</Label>
                    <Input
                      id="customerEmail"
                      type="email"
                      value={form.customerEmail}
                      onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                      placeholder="email@example.com"
                      className="mt-1"
                    />
                    {errors.customerEmail && (
                      <p className="mt-1 text-xs text-red-500">{errors.customerEmail}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Доставка */}
            <Card>
              <CardContent className="p-5">
                <h2 className="mb-4 text-lg font-bold">Способ доставки</h2>
                <div className="space-y-2">
                  {deliveryOptions.map((option) => (
                    <label
                      key={option.value}
                      className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition-colors ${
                        form.deliveryMethod === option.value
                          ? "border-primary bg-primary/5"
                          : "hover:bg-gray-50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="deliveryMethod"
                        value={option.value}
                        checked={form.deliveryMethod === option.value}
                        onChange={(e) =>
                          setForm({ ...form, deliveryMethod: e.target.value as DeliveryMethod })
                        }
                        className="sr-only"
                      />
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                          form.deliveryMethod === option.value
                            ? "bg-primary text-white"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {option.icon}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{option.label}</p>
                        <p className="text-sm text-muted-foreground">{option.description}</p>
                      </div>
                      <span className="font-semibold">
                        {option.price === 0 ? "Бесплатно" : formatPrice(option.price)}
                      </span>
                    </label>
                  ))}
                </div>

                {form.deliveryMethod !== "PICKUP" && (
                  <div className="mt-4">
                    <Label htmlFor="deliveryAddress">Адрес доставки *</Label>
                    <Input
                      id="deliveryAddress"
                      value={form.deliveryAddress}
                      onChange={(e) => setForm({ ...form, deliveryAddress: e.target.value })}
                      placeholder="г. Москва, ул. Примерная, д. 1, кв. 1"
                      className="mt-1"
                    />
                    {errors.deliveryAddress && (
                      <p className="mt-1 text-xs text-red-500">{errors.deliveryAddress}</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Комментарий */}
            <Card>
              <CardContent className="p-5">
                <Label htmlFor="comment">Комментарий к заказу</Label>
                <textarea
                  id="comment"
                  value={form.comment}
                  onChange={(e) => setForm({ ...form, comment: e.target.value })}
                  placeholder="Дополнительные пожелания..."
                  rows={3}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </CardContent>
            </Card>
          </div>

          {/* Итого */}
          <div>
            <Card className="sticky top-32">
              <CardContent className="p-5">
                <h2 className="mb-4 text-lg font-bold">Ваш заказ</h2>

                <div className="max-h-48 space-y-2 overflow-y-auto">
                  {items.map((item) => (
                    <div key={item.id} className="flex items-start justify-between gap-2 text-sm">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{item.product.name}</p>
                        <p className="text-xs text-muted-foreground">{item.quantity} шт.</p>
                      </div>
                      {item.offer && (
                        <span className="shrink-0 font-medium">
                          {formatPrice(item.offer.retailPrice * item.quantity)}
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                <Separator className="my-4" />

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Товары</span>
                    <span>{formatPrice(totalAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Доставка</span>
                    <span>{deliveryCost === 0 ? "Бесплатно" : formatPrice(deliveryCost)}</span>
                  </div>
                </div>

                <Separator className="my-4" />

                <div className="flex justify-between text-lg font-bold">
                  <span>Итого</span>
                  <span className="text-primary">{formatPrice(grandTotal)}</span>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="mt-4 w-full gap-2"
                  disabled={submitting}
                >
                  {submitting ? (
                    "Оформление..."
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Подтвердить заказ
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  )
}