import { prisma } from "@/lib/prisma"
import type { AddToCartInput } from "@/lib/validators/cart"

export async function getOrCreateCart(userId: string) {
  return prisma.cart.upsert({
    where: { userId },
    create: { userId },
    update: {},
    include: {
      items: {
        include: {
          product: {
            include: {
              category: { select: { id: true, name: true, slug: true } },
            },
          },
        },
        orderBy: { id: "asc" },
      },
    },
  })
}

export async function getCartWithOffers(userId: string) {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          product: {
            include: {
              category: { select: { id: true, name: true, slug: true } },
              offers: {
                include: {
                  supplier: { select: { id: true, name: true } },
                },
              },
            },
          },
        },
        orderBy: { id: "asc" },
      },
    },
  })

  if (!cart) return null

  // Обогащаем каждый item данными из оффера
  const enrichedItems = cart.items.map((item) => {
    const offer = item.product.offers.find(
      (o) => o.supplierId === item.supplierId
    )
    return {
      ...item,
      offer: offer
        ? {
            retailPrice: offer.retailPrice,
            quantity: offer.quantity,
            deliveryDays: offer.deliveryDays,
            warehouse: offer.warehouse,
            supplierName: offer.supplier.name,
          }
        : null,
    }
  })

  return {
    ...cart,
    items: enrichedItems,
  }
}

export async function addToCart(userId: string, input: AddToCartInput) {
  const cart = await prisma.cart.upsert({
    where: { userId },
    create: { userId },
    update: {},
  })

  // Проверить, что оффер существует и есть в наличии
  const offer = await prisma.supplierOffer.findFirst({
    where: {
      productId: input.productId,
      supplierId: input.supplierId,
      quantity: { gt: 0 },
    },
  })

  if (!offer) {
    throw new Error("Товар недоступен у данного поставщика")
  }

  // Upsert item
  const existing = await prisma.cartItem.findFirst({
    where: {
      cartId: cart.id,
      productId: input.productId,
      supplierId: input.supplierId,
    },
  })

  if (existing) {
    const newQty = existing.quantity + input.quantity
    if (newQty > offer.quantity) {
      throw new Error(`Доступно только ${offer.quantity} шт.`)
    }
    return prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: newQty },
    })
  }

  if (input.quantity > offer.quantity) {
    throw new Error(`Доступно только ${offer.quantity} шт.`)
  }

  return prisma.cartItem.create({
    data: {
      cartId: cart.id,
      productId: input.productId,
      supplierId: input.supplierId,
      quantity: input.quantity,
    },
  })
}

export async function updateCartItemQuantity(
  userId: string,
  itemId: string,
  quantity: number
) {
  const cart = await prisma.cart.findUnique({ where: { userId } })
  if (!cart) throw new Error("Корзина не найдена")

  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, cartId: cart.id },
  })
  if (!item) throw new Error("Товар не найден в корзине")

  // Проверить наличие
  if (item.supplierId) {
    const offer = await prisma.supplierOffer.findFirst({
      where: {
        productId: item.productId,
        supplierId: item.supplierId,
        quantity: { gte: quantity },
      },
    })
    if (!offer) {
      throw new Error("Недостаточно товара в наличии")
    }
  }

  return prisma.cartItem.update({
    where: { id: itemId },
    data: { quantity },
  })
}

export async function removeCartItem(userId: string, itemId: string) {
  const cart = await prisma.cart.findUnique({ where: { userId } })
  if (!cart) throw new Error("Корзина не найдена")

  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, cartId: cart.id },
  })
  if (!item) throw new Error("Товар не найден в корзине")

  return prisma.cartItem.delete({ where: { id: itemId } })
}

export async function clearCart(userId: string) {
  const cart = await prisma.cart.findUnique({ where: { userId } })
  if (!cart) return

  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } })
}

export async function getCartItemCount(userId: string): Promise<number> {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: { items: true },
  })
  if (!cart) return 0
  return cart.items.reduce((sum, item) => sum + item.quantity, 0)
}
