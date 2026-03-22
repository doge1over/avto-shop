"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { ShoppingCart, Check, Loader2 } from "lucide-react"

interface AddToCartButtonProps {
  productId: string
  supplierId: string
  size?: "default" | "sm" | "lg" | "icon"
  className?: string
}

export function AddToCartButton({ productId, supplierId, size = "default", className }: AddToCartButtonProps) {
  const { data: session } = useSession()
  const router = useRouter()
  const [state, setState] = useState<"idle" | "loading" | "added">("idle")
  const [error, setError] = useState<string | null>(null)

  async function handleClick() {
    if (!session?.user) {
      router.push("/login")
      return
    }

    setState("loading")
    setError(null)

    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, supplierId, quantity: 1 }),
      })
      const data = await res.json()

      if (data.success) {
        setState("added")
        setTimeout(() => setState("idle"), 2000)
      } else {
        setError(data.error)
        setState("idle")
      }
    } catch {
      setError("Ошибка")
      setState("idle")
    }
  }

  return (
    <div>
      <Button
        size={size}
        className={`gap-2 ${className ?? ""}`}
        onClick={handleClick}
        disabled={state === "loading"}
        variant={state === "added" ? "outline" : "default"}
      >
        {state === "loading" ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : state === "added" ? (
          <>
            <Check className="h-4 w-4" />
            Добавлено
          </>
        ) : (
          <>
            <ShoppingCart className="h-4 w-4" />
            В корзину
          </>
        )}
      </Button>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  )
}