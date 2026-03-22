"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { CheckCircle2, Package, ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { Suspense } from "react"

function SuccessContent() {
  const searchParams = useSearchParams()
  const orderNumber = searchParams.get("order")

  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <Card>
        <CardContent className="p-8">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
            <CheckCircle2 className="h-10 w-10 text-green-600" />
          </div>

          <h1 className="mb-2 text-2xl font-bold">Заказ оформлен!</h1>

          {orderNumber && (
            <p className="mb-2 text-lg">
              Номер заказа: <span className="font-mono font-bold text-primary">{orderNumber}</span>
            </p>
          )}

          <p className="mb-6 text-sm text-muted-foreground">
            Мы отправим подтверждение на вашу электронную почту.
            Вы можете отслеживать статус заказа в личном кабинете.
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

export default function CheckoutSuccessPage() {
  return (
    <Suspense>
      <SuccessContent />
    </Suspense>
  )
}