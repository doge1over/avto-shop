"use client"

import { useState, useEffect, useCallback } from "react"
import { useSession } from "next-auth/react"

interface CartOffer {
  retailPrice: number
  quantity: number
  deliveryDays: number
  warehouse: string | null
  supplierName: string
}

interface CartProduct {
  id: string
  name: string
  slug: string
  oemNumber: string
  brand: string | null
  images: string[]
  category: { id: string; name: string; slug: string }
}

export interface CartItem {
  id: string
  cartId: string
  productId: string
  supplierId: string | null
  quantity: number
  product: CartProduct
  offer: CartOffer | null
}

interface Cart {
  id: string
  userId: string
  items: CartItem[]
}

// Локальная корзина для гостей
interface LocalCartItem {
  productId: string
  supplierId: string
  quantity: number
}

const LOCAL_CART_KEY = "avto-shop-cart"

function getLocalCart(): LocalCartItem[] {
  if (typeof window === "undefined") return []
  try {
    const data = localStorage.getItem(LOCAL_CART_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

function setLocalCart(items: LocalCartItem[]) {
  if (typeof window === "undefined") return
  localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(items))
}

export function useCart() {
  const { data: session, status } = useSession()
  const [cart, setCart] = useState<Cart | null>(null)
  const [localItems, setLocalItems] = useState<LocalCartItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const isAuthenticated = status === "authenticated" && !!session?.user

  // Загрузить корзину
  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      setLocalItems(getLocalCart())
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const res = await fetch("/api/cart")
      const data = await res.json()
      if (data.success) {
        setCart(data.data)
      }
    } catch {
      setError("Не удалось загрузить корзину")
    } finally {
      setLoading(false)
    }
  }, [isAuthenticated])

  useEffect(() => {
    if (status !== "loading") {
      fetchCart()
    }
  }, [status, fetchCart])

  // Синхронизация localStorage → БД при логине
  useEffect(() => {
    if (!isAuthenticated) return
    const local = getLocalCart()
    if (local.length === 0) return

    async function syncLocalCart() {
      for (const item of local) {
        try {
          await fetch("/api/cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item),
          })
        } catch { /* skip failed items */ }
      }
      localStorage.removeItem(LOCAL_CART_KEY)
      setLocalItems([])
      fetchCart()
    }
    syncLocalCart()
  }, [isAuthenticated, fetchCart])

  const addToCart = useCallback(
    async (productId: string, supplierId: string, quantity = 1) => {
      setError(null)

      if (!isAuthenticated) {
        const local = getLocalCart()
        const existing = local.find(
          (i) => i.productId === productId && i.supplierId === supplierId
        )
        if (existing) {
          existing.quantity += quantity
        } else {
          local.push({ productId, supplierId, quantity })
        }
        setLocalCart(local)
        setLocalItems([...local])
        return
      }

      try {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId, supplierId, quantity }),
        })
        const data = await res.json()
        if (data.success) {
          setCart(data.data)
        } else {
          setError(data.error)
        }
      } catch {
        setError("Не удалось добавить товар")
      }
    },
    [isAuthenticated]
  )

  const updateQuantity = useCallback(
    async (itemId: string, quantity: number) => {
      setError(null)

      if (!isAuthenticated) {
        // Для локальной корзины itemId — это индекс
        const local = getLocalCart()
        const idx = parseInt(itemId, 10)
        if (local[idx]) {
          local[idx].quantity = quantity
          setLocalCart(local)
          setLocalItems([...local])
        }
        return
      }

      try {
        const res = await fetch("/api/cart", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ itemId, quantity }),
        })
        const data = await res.json()
        if (data.success) {
          setCart(data.data)
        } else {
          setError(data.error)
        }
      } catch {
        setError("Не удалось обновить количество")
      }
    },
    [isAuthenticated]
  )

  const removeItem = useCallback(
    async (itemId: string) => {
      setError(null)

      if (!isAuthenticated) {
        const local = getLocalCart()
        const idx = parseInt(itemId, 10)
        local.splice(idx, 1)
        setLocalCart(local)
        setLocalItems([...local])
        return
      }

      try {
        const res = await fetch(`/api/cart?itemId=${itemId}`, {
          method: "DELETE",
        })
        const data = await res.json()
        if (data.success) {
          setCart(data.data)
        } else {
          setError(data.error)
        }
      } catch {
        setError("Не удалось удалить товар")
      }
    },
    [isAuthenticated]
  )

  const items = isAuthenticated ? (cart?.items ?? []) : []
  const itemCount = isAuthenticated
    ? items.reduce((sum, item) => sum + item.quantity, 0)
    : localItems.reduce((sum, item) => sum + item.quantity, 0)
  const totalAmount = items.reduce(
    (sum, item) => sum + (item.offer?.retailPrice ?? 0) * item.quantity,
    0
  )

  return {
    items,
    localItems,
    itemCount,
    totalAmount,
    loading,
    error,
    isAuthenticated,
    addToCart,
    updateQuantity,
    removeItem,
    refetch: fetchCart,
  }
}