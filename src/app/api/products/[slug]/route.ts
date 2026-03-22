import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { getProductBySlug } from "@/services/product.service"
import { indexProduct, removeProductFromIndex } from "@/services/search.service"
import { productUpdateSchema } from "@/lib/validators/product"

// GET /api/products/:slug
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params
    const product = await getProductBySlug(slug)

    if (!product) {
      return NextResponse.json(
        { success: false, error: "Товар не найден" },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, data: product })
  } catch {
    return NextResponse.json(
      { success: false, error: "Ошибка сервера" },
      { status: 500 }
    )
  }
}

// PUT /api/products/:slug (admin)
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const session = await auth()
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Недостаточно прав" },
        { status: 403 }
      )
    }

    const { slug } = await params
    const body = await request.json()
    const parsed = productUpdateSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 }
      )
    }

    const product = await prisma.product.update({
      where: { slug },
      data: parsed.data,
    })

    try {
      await indexProduct(product.id)
    } catch {
      // Не блокируем обновление
    }

    return NextResponse.json({ success: true, data: product })
  } catch {
    return NextResponse.json(
      { success: false, error: "Ошибка сервера" },
      { status: 500 }
    )
  }
}

// DELETE /api/products/:slug (admin)
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const session = await auth()
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Недостаточно прав" },
        { status: 403 }
      )
    }

    const { slug } = await params
    const product = await prisma.product.delete({ where: { slug } })

    try {
      await removeProductFromIndex(product.id)
    } catch {
      // Не блокируем удаление
    }

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json(
      { success: false, error: "Ошибка сервера" },
      { status: 500 }
    )
  }
}
