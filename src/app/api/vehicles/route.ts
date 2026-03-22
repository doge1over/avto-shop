import { NextRequest, NextResponse } from "next/server"
import {
  getMakes,
  getModelsByMake,
  getYearsByModel,
  getModificationsByYear,
  getProductsByModification,
} from "@/services/vehicle.service"

// GET /api/vehicles?step=makes
// GET /api/vehicles?step=models&makeId=xxx
// GET /api/vehicles?step=years&modelId=xxx
// GET /api/vehicles?step=modifications&yearId=xxx
// GET /api/vehicles?step=products&modificationId=xxx
export async function GET(request: NextRequest) {
  try {
    const step = request.nextUrl.searchParams.get("step")

    switch (step) {
      case "makes": {
        const data = await getMakes()
        return NextResponse.json({ success: true, data })
      }

      case "models": {
        const makeId = request.nextUrl.searchParams.get("makeId")
        if (!makeId) {
          return NextResponse.json(
            { success: false, error: "makeId обязателен" },
            { status: 400 }
          )
        }
        const data = await getModelsByMake(makeId)
        return NextResponse.json({ success: true, data })
      }

      case "years": {
        const modelId = request.nextUrl.searchParams.get("modelId")
        if (!modelId) {
          return NextResponse.json(
            { success: false, error: "modelId обязателен" },
            { status: 400 }
          )
        }
        const data = await getYearsByModel(modelId)
        return NextResponse.json({ success: true, data })
      }

      case "modifications": {
        const yearId = request.nextUrl.searchParams.get("yearId")
        if (!yearId) {
          return NextResponse.json(
            { success: false, error: "yearId обязателен" },
            { status: 400 }
          )
        }
        const data = await getModificationsByYear(yearId)
        return NextResponse.json({ success: true, data })
      }

      case "products": {
        const modificationId = request.nextUrl.searchParams.get("modificationId")
        if (!modificationId) {
          return NextResponse.json(
            { success: false, error: "modificationId обязателен" },
            { status: 400 }
          )
        }
        const data = await getProductsByModification(modificationId)
        return NextResponse.json({ success: true, data })
      }

      default:
        return NextResponse.json(
          { success: false, error: "Укажите step: makes, models, years, modifications, products" },
          { status: 400 }
        )
    }
  } catch {
    return NextResponse.json(
      { success: false, error: "Ошибка сервера" },
      { status: 500 }
    )
  }
}
