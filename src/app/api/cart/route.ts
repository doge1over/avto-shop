import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { addToCartSchema, updateCartItemSchema } from "@/lib/validators/cart"
import {
  getCartWithOffers,
  addToCart,
  updateCartItemQuantity,
  removeCartItem,
} from "@/services/cart.service"

// GET /api/cart — получить корзину
export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json(
      { success: false, error: "Необходима авторизация" },
      { status: 401 }
    )
  }

  try {
    const cart = await getCartWithOffers(session.user.id)
    return NextResponse.json({ success: true, data: cart })
  } catch {
    return NextResponse.json(
      { success: false, error: "Ошибка при получении корзины" },
      { status: 500 }
    )
  }
}

// POST /api/cart — добавить товар в корзину
export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json(
      { success: false, error: "Необходима авторизация" },
      { status: 401 }
    )
  }

  try {
    const body = await request.json()
    const parsed = addToCartSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message ?? "Невалидные данные" },
        { status: 400 }
      )
    }

    await addToCart(session.user.id, parsed.data)
    const cart = await getCartWithOffers(session.user.id)
    return NextResponse.json({ success: true, data: cart })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Ошибка"
    return NextResponse.json(
      { success: false, error: message },
      { status: 400 }
    )
  }
}

// PATCH /api/cart — обновить количество
export async function PATCH(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json(
      { success: false, error: "Необходима авторизация" },
      { status: 401 }
    )
  }

  try {
    const body = await request.json()
    const { itemId, ...rest } = body
    if (!itemId) {
      return NextResponse.json(
        { success: false, error: "Укажите itemId" },
        { status: 400 }
      )
    }

    const parsed = updateCartItemSchema.safeParse(rest)
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message ?? "Невалидные данные" },
        { status: 400 }
      )
    }

    await updateCartItemQuantity(session.user.id, itemId, parsed.data.quantity)
    const cart = await getCartWithOffers(session.user.id)
    return NextResponse.json({ success: true, data: cart })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Ошибка"
    return NextResponse.json(
      { success: false, error: message },
      { status: 400 }
    )
  }
}

// DELETE /api/cart — удалить товар из корзины
export async function DELETE(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json(
      { success: false, error: "Необходима авторизация" },
      { status: 401 }
    )
  }

  try {
    const { searchParams } = new URL(request.url)
    const itemId = searchParams.get("itemId")

    if (!itemId) {
      return NextResponse.json(
        { success: false, error: "Укажите itemId" },
        { status: 400 }
      )
    }

    await removeCartItem(session.user.id, itemId)
    const cart = await getCartWithOffers(session.user.id)
    return NextResponse.json({ success: true, data: cart })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Ошибка"
    return NextResponse.json(
      { success: false, error: message },
      { status: 400 }
    )
  }
}