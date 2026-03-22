"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { CheckCircle2, XCircle, Loader2, Package, ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { Suspense } from "react"

type Status = "loading" | "paid" | "pending" | "failed"

function ResultContent() {
  const searchParams = useSearchParams()
  const orderNumber = searchParams.get("order")
  const [status, setStatus] = useState<Status>("loading")

  useEffect(() => {
    if (!orderNumber) {
      setStatus("failed")
      return
    }

    // Проверяем статус заказа через API
    async function checkStatus() {
      try {
        const res = await fetch(`/api/orders?page=1&limit=1`)
        const data = await res.json()
        if (data.success) {
          const order = data.data.items.find(
            (o: { orderNumber: string }) => o.orderNumber === orderNumber
          )
          if (order) {
            if (order.paymentStatus === "PAID") {
              setStatus("paid")
            } else if (order.paymentStatus === "FAILED") {
              setStatus("failed")
            } else {
              setStatus("pending")
            }
            return
          }
        }
        setStatus("pending")
      } catch {
        setStatus("pending")
      }
    }

    checkStatus()
  }, [orderNumber])

  if (status === "loading") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <Card>
          <CardContent className="p-8">
            <Loader2 className="mx-auto mb-4 h-12 w-12 animate-spin text-[#C62828]" />
            <p className="text-[15px] text-[#5C5C5C]">Проверяем статус оплаты...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (status === "failed") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <Card>
          <CardContent className="p-8">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-100">
              <XCircle className="h-10 w-10 text-red-600" />
            </div>
            <h1 className="mb-2 text-2xl font-bold text-[#1A1A1A]">Оплата не прошла</h1>
            {orderNumber && (
              <p className="mb-2 text-[15px] text-[#5C5C5C]">
                Заказ <span className="font-mono font-bold text-[#C62828]">{orderNumber}</span> сохранён.
              </p>
            )}
            <p className="mb-6 text-sm text-[#9E9E9E]">
              Вы можете попробовать оплатить заказ снова или связаться с нами.
            </p>
            <div className="flex flex-col gap-2">
              <Link href="/orders" className={cn(buttonVariants(), "gap-2")}>
                <Package className="h-4 w-4" />
                Мои заказы
              </Link>
              <Link href="/catalog" className={cn(buttonVariants({ variant: "outline" }), "gap-2")}>
                Вернуться в каталог
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // paid или pending
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <Card>
        <CardContent className="p-8">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
            <CheckCircle2 className="h-10 w-10 text-green-600" />
          </div>
          <h1 className="mb-2 text-2xl font-bold text-[#1A1A1A]">
            {status === "paid" ? "Оплата прошла успешно!" : "Заказ оформлен!"}
          </h1>
          {orderNumber && (
            <p className="mb-2 text-lg">
              Номер заказа: <span className="font-mono font-bold text-[#C62828]">{orderNumber}</span>
            </p>
          )}
          <p className="mb-6 text-sm text-[#9E9E9E]">
            {status === "paid"
              ? "Мы отправим подтверждение на вашу электронную почту."
              : "Оплата обрабатывается. Статус обновится автоматически."}
          </p>
          <div className="flex flex-col gap-2">
            <Link href="/orders" className={cn(buttonVariants(), "gap-2")}>
              <Package className="h-4 w-4" />
              Мои заказы
            </Link>
            <Link href="/catalog" className={cn(buttonVariants({ variant: "outline" }), "gap-2")}>
              Продолжить покупки
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function CheckoutResultPage() {
  return (
    <Suspense>
      <ResultContent />
    </Suspense>
  )
}