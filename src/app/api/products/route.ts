import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { getProducts } from "@/services/product.service"
import { indexProduct } from "@/services/search.service"
import { productQuerySchema, productCreateSchema } from "@/lib/validators/product"

// GET /api/products — список с фильтрацией и пагинацией
export async function GET(request: NextRequest) {
  try {
    const searchParams = Object.fromEntries(request.nextUrl.searchParams)
    const parsed = productQuerySchema.safeParse(searchParams)

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 }
      )
    }

    const result = await getProducts(parsed.data)

    return NextResponse.json({ success: true, data: result })
  } catch {
    return NextResponse.json(
      { success: false, error: "Ошибка сервера" },
      { status: 500 }
    )
  }
}

// POST /api/products — создание товара (admin)
export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Недостаточно прав" },
        { status: 403 }
      )
    }

    const body = await request.json()
    const parsed = productCreateSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 }
      )
    }

    const product = await prisma.product.create({
      data: parsed.data,
    })

    // Индексация в Meilisearch
    try {
      await indexProduct(product.id)
    } catch {
      // Не блокируем создание если Meilisearch недоступен
    }

    return NextResponse.json({ success: true, data: product }, { status: 201 })
  } catch {
    return NextResponse.json(
      { success: false, error: "Ошибка сервера" },
      { status: 500 }
    )
  }
}
