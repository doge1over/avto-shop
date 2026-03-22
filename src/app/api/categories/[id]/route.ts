import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

// GET /api/categories/:id
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const category = await prisma.category.findUnique({
      where: { id },
      include: {
        children: { orderBy: { sortOrder: "asc" } },
        parent: true,
      },
    })

    if (!category) {
      return NextResponse.json(
        { success: false, error: "Категория не найдена" },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, data: category })
  } catch {
    return NextResponse.json(
      { success: false, error: "Ошибка сервера" },
      { status: 500 }
    )
  }
}

// PUT /api/categories/:id (admin)
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Недостаточно прав" },
        { status: 403 }
      )
    }

    const { id } = await params
    const body = await request.json()

    const category = await prisma.category.update({
      where: { id },
      data: body,
    })

    return NextResponse.json({ success: true, data: category })
  } catch {
    return NextResponse.json(
      { success: false, error: "Ошибка сервера" },
      { status: 500 }
    )
  }
}

// DELETE /api/categories/:id (admin)
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Недостаточно прав" },
        { status: 403 }
      )
    }

    const { id } = await params
    await prisma.category.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json(
      { success: false, error: "Ошибка сервера" },
      { status: 500 }
    )
  }
}
