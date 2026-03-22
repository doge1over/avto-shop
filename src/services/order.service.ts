import { prisma } from "@/lib/prisma"
import { generateOrderNumber } from "@/lib/utils"
import { createPayment } from "@/lib/yookassa"
import type { CreateOrderInput } from "@/lib/validators/order"
import { clearCart, getCartWithOffers } from "./cart.service"

export async function createOrder(userId: string, input: CreateOrderInput) {
  const cart = await getCartWithOffers(userId)

  if (!cart || cart.items.length === 0) {
    throw new Error("Корзина пуста")
  }

  // Проверить актуальность офферов
  for (const item of cart.items) {
    if (!item.offer) {
      throw new Error(`Товар "${item.product.name}" больше недоступен`)
    }
    if (item.offer.quantity < item.quantity) {
      throw new Error(
        `Товара "${item.product.name}" осталось только ${item.offer.quantity} шт.`
      )
    }
  }

  // Расчёт итогов
  const totalAmount = cart.items.reduce((sum, item) => {
    return sum + (item.offer?.retailPrice ?? 0) * item.quantity
  }, 0)

  // Стоимость доставки
  const deliveryCost =
    input.deliveryMethod === "PICKUP"
      ? 0
      : input.deliveryMethod === "COURIER"
        ? 50000 // 500 руб
        : 80000 // 800 руб ТК

  const orderNumber = generateOrderNumber()
  const grandTotal = totalAmount + deliveryCost

  const order = await prisma.order.create({
    data: {
      orderNumber,
      userId,
      status: "NEW",
      totalAmount: grandTotal,
      deliveryMethod: input.deliveryMethod,
      deliveryAddress: input.deliveryAddress,
      deliveryCost,
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      customerEmail: input.customerEmail,
      comment: input.comment,
      paymentStatus: "PENDING",
      items: {
        create: cart.items.map((item) => ({
          productId: item.productId,
          name: item.product.name,
          oemNumber: item.product.oemNumber,
          price: item.offer!.retailPrice,
          quantity: item.quantity,
          supplierId: item.supplierId,
        })),
      },
    },
    include: {
      items: true,
    },
  })

  // Создать платёж в ЮKassa
  let paymentUrl: string | null = null
  try {
    const itemCount = order.items.length
    const { paymentId, confirmationUrl } = await createPayment({
      amount: grandTotal,
      orderNumber,
      description: `Заказ ${orderNumber} (${itemCount} товар${itemCount > 1 ? "ов" : ""})`,
      customerEmail: input.customerEmail,
    })

    await prisma.order.update({
      where: { id: order.id },
      data: { paymentId },
    })

    paymentUrl = confirmationUrl
  } catch {
    // Платёж не создался — заказ всё равно сохраняется, можно оплатить позже
  }

  // Очистить корзину
  await clearCart(userId)

  return { ...order, paymentUrl }
}

export async function getOrdersByUser(
  userId: string,
  page = 1,
  limit = 10
) {
  const [items, total] = await Promise.all([
    prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              select: { slug: true, images: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.order.count({ where: { userId } }),
  ])

  return {
    items,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  }
}

export async function getOrderByNumber(orderNumber: string, userId: string) {
  return prisma.order.findFirst({
    where: { orderNumber, userId },
    include: {
      items: {
        include: {
          product: {
            select: { slug: true, images: true },
          },
        },
      },
    },
  })
}