"use client"

import Link from "next/link"
import { ShoppingCart } from "lucide-react"
import { useCart } from "@/hooks/useCart"

export function CartBadge() {
  const { itemCount } = useCart()

  return (
    <Link href="/cart" className="flex items-center gap-2">
      <div className="relative">
        <ShoppingCart className="h-6 w-6 text-[#1A1A1A]" />
        {itemCount > 0 && (
          <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C62828] px-1 text-[11px] font-bold text-white">
            {itemCount > 99 ? "99+" : itemCount}
          </span>
        )}
      </div>
      <span className="hidden text-sm font-medium text-[#1A1A1A] lg:inline">Корзина</span>
    </Link>
  )
}