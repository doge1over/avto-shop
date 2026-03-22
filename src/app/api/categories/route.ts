import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

// GET /api/categories — дерево категорий
export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      where: { parentId: null },
      include: {
        children: {
          orderBy: { sortOrder: "asc" },
        },
      },
      orderBy: { sortOrder: "asc" },
    })

    return NextResponse.json({ success: true, data: categories })
  } catch {
    return NextResponse.json(
      { success: false, error: "Ошибка сервера" },
      { status: 500 }
    )
  }
}

// POST /api/categories — создание категории (admin)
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
    const { name, slug, parentId, sortOrder } = body

    if (!name || !slug) {
      return NextResponse.json(
        { success: false, error: "Название и slug обязательны" },
        { status: 400 }
      )
    }

    const category = await prisma.category.create({
      data: {
        name,
        slug,
        parentId: parentId || null,
        sortOrder: sortOrder ?? 0,
      },
    })

    return NextResponse.json({ success: true, data: category }, { status: 201 })
  } catch {
    return NextResponse.json(
      { success: false, error: "Ошибка сервера" },
      { status: 500 }
    )
  }
}
