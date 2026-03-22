import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { createOrderSchema } from "@/lib/validators/order"
import { createOrder, getOrdersByUser } from "@/services/order.service"

// GET /api/orders — список заказов пользователя
export async function GET(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json(
      { success: false, error: "Необходима авторизация" },
      { status: 401 }
    )
  }

  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get("page") ?? "1", 10)
    const limit = parseInt(searchParams.get("limit") ?? "10", 10)

    const result = await getOrdersByUser(session.user.id, page, limit)
    return NextResponse.json({ success: true, data: result })
  } catch {
    return NextResponse.json(
      { success: false, error: "Ошибка при получении заказов" },
      { status: 500 }
    )
  }
}

// POST /api/orders — создать заказ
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
    const parsed = createOrderSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message ?? "Невалидные данные" },
        { status: 400 }
      )
    }

    const order = await createOrder(session.user.id, parsed.data)
    return NextResponse.json(
      { success: true, data: order },
      { status: 201 }
    )
  } catch (error) {
    const message = error instanceof Error ? error.message : "Ошибка при создании заказа"
    return NextResponse.json(
      { success: false, error: message },
      { status: 400 }
    )
  }
}