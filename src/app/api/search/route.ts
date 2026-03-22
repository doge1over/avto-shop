import { NextRequest, NextResponse } from "next/server"
import { searchProducts } from "@/services/search.service"

// GET /api/search?q=фильтр&brand=Toyota&categoryId=xxx&limit=20&offset=0
export async function GET(request: NextRequest) {
  try {
    const q = request.nextUrl.searchParams.get("q")

    if (!q || q.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: "Параметр q обязателен" },
        { status: 400 }
      )
    }

    const brand = request.nextUrl.searchParams.get("brand")
    const categoryId = request.nextUrl.searchParams.get("categoryId")
    const limit = parseInt(request.nextUrl.searchParams.get("limit") ?? "20", 10)
    const offset = parseInt(request.nextUrl.searchParams.get("offset") ?? "0", 10)

    const filter: string[] = []
    if (brand) filter.push(`brand = "${brand}"`)
    if (categoryId) filter.push(`categoryId = "${categoryId}"`)

    const result = await searchProducts(q, { filter, limit, offset })

    return NextResponse.json({
      success: true,
      data: {
        items: result.hits,
        total: result.estimatedTotalHits,
        query: result.query,
        processingTimeMs: result.processingTimeMs,
      },
    })
  } catch {
    return NextResponse.json(
      { success: false, error: "Ошибка поиска" },
      { status: 500 }
    )
  }
}
