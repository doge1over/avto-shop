import * as XLSX from "xlsx"
import * as fs from "fs"
import * as path from "path"
import { BaseSupplierAdapter } from "./base.adapter"
import type {
  SupplierProduct,
  SupplierPrice,
  SupplierAvailability,
  SupplierSearchResult,
} from "@/types/supplier"
import type { TireXlsRow, TireMetadata } from "@/types/tire"

/** Начальная строка данных в XLS (0-indexed, после шапки) */
const DATA_START_ROW = 5

/**
 * Адаптер для поставщика шин, работающий через XLS-прайсы.
 *
 * settings.xlsPath — путь к XLS-файлу (абсолютный или относительно корня проекта)
 * settings.xmlUrl  — URL XML-фида для автообновления (опционально)
 */
export class TireXlsAdapter extends BaseSupplierAdapter {
  private rows: TireXlsRow[] | null = null

  private get xlsPath(): string {
    const p = (this.config.settings as Record<string, unknown>)?.xlsPath as string
    if (!p) throw new Error("TireXlsAdapter: не указан settings.xlsPath")
    return path.isAbsolute(p) ? p : path.resolve(process.cwd(), p)
  }

  /** Парсинг XLS файла в массив строк */
  private parseXls(): TireXlsRow[] {
    if (this.rows) return this.rows

    const filePath = this.xlsPath
    if (!fs.existsSync(filePath)) {
      throw new Error(`TireXlsAdapter: файл не найден: ${filePath}`)
    }

    const workbook = XLSX.readFile(filePath)
    const sheet = workbook.Sheets[workbook.SheetNames[0]]
    const raw = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1 })

    this.rows = []
    for (let i = DATA_START_ROW; i < raw.length; i++) {
      const r = raw[i] as (string | number | null | undefined)[]
      if (!r || !r[1]) continue // Пропускаем строки без артикула

      this.rows.push({
        name: String(r[0] ?? ""),
        article: String(r[1] ?? ""),
        brand: String(r[2] ?? ""),
        model: String(r[3] ?? ""),
        width: String(r[4] ?? ""),
        height: String(r[5] ?? ""),
        diameter: String(r[6] ?? ""),
        season: String(r[7] ?? ""),
        studs: String(r[8] ?? ""),
        loadIndex: String(r[9] ?? ""),
        speedIndex: String(r[10] ?? ""),
        reinforced: String(r[11] ?? ""),
        runflat: String(r[12] ?? ""),
        wholesalePrice: typeof r[13] === "number" ? r[13] : null,
        retailPrice: typeof r[15] === "number" ? r[15] : null,
        smallWholesalePrice: typeof r[17] === "number" ? r[17] : null,
        centralWarehouse: r[19] ?? null,
        remoteWarehouse: r[20] ?? null,
        totalStock: r[21] ?? null,
      })
    }

    return this.rows
  }

  private parseSeason(season: string): TireMetadata["season"] {
    const s = season.toLowerCase()
    if (s.includes("зимн")) return "winter"
    if (s.includes("летн")) return "summer"
    return "allseason"
  }

  private parseStock(value: string | number | null | undefined): number {
    if (value === null || value === undefined) return 0
    if (typeof value === "number") return value
    const s = String(value).trim()
    if (s.startsWith("больше")) {
      const num = parseInt(s.replace(/\D/g, ""), 10)
      return isNaN(num) ? 50 : num
    }
    const n = parseInt(s, 10)
    return isNaN(n) ? 0 : n
  }

  async fetchProducts(): Promise<SupplierProduct[]> {
    const rows = this.parseXls()

    return rows.map((row) => {
      const metadata: TireMetadata = {
        type: "tire",
        width: parseInt(row.width, 10) || 0,
        height: parseInt(row.height, 10) || 0,
        diameter: row.diameter,
        season: this.parseSeason(row.season),
        studded: row.studs === "Ш" || row.studs.toLowerCase().includes("шип"),
        loadIndex: row.loadIndex,
        speedIndex: row.speedIndex,
        reinforced: row.reinforced === "ДА" || row.reinforced === "C",
        runflat: row.runflat === "ДА",
        model: row.model,
      }

      return {
        oemNumber: row.article,
        name: row.name.trim(),
        brand: row.brand,
        description: this.buildDescription(row, metadata),
        categoryCode: "tires",
        metadata,
      } as SupplierProduct & { metadata: TireMetadata }
    })
  }

  async fetchPrices(oemNumbers: string[]): Promise<SupplierPrice[]> {
    const rows = this.parseXls()
    const oemSet = new Set(oemNumbers)

    const results: SupplierPrice[] = []
    for (const row of rows) {
      if (!oemSet.has(row.article)) continue

      const centralStock = this.parseStock(row.centralWarehouse)
      const remoteStock = this.parseStock(row.remoteWarehouse)

      // Используем оптовую цену как закупочную (в рублях, переводим в копейки)
      const price = row.wholesalePrice
      if (!price) continue

      if (centralStock > 0) {
        results.push({
          oemNumber: row.article,
          price: Math.round(price * 100),
          quantity: centralStock,
          deliveryDays: 1,
          warehouse: "Центральный склад",
        })
      }

      if (remoteStock > 0) {
        results.push({
          oemNumber: row.article,
          price: Math.round(price * 100),
          quantity: remoteStock,
          deliveryDays: 3,
          warehouse: "Удалённый склад",
        })
      }

      // Если нет данных по складам, но цена есть — общий остаток
      if (centralStock === 0 && remoteStock === 0) {
        const totalStock = this.parseStock(row.totalStock)
        if (totalStock > 0) {
          results.push({
            oemNumber: row.article,
            price: Math.round(price * 100),
            quantity: totalStock,
            deliveryDays: 2,
            warehouse: "Склад",
          })
        }
      }
    }

    return results
  }

  async fetchAvailability(oemNumbers: string[]): Promise<SupplierAvailability[]> {
    const prices = await this.fetchPrices(oemNumbers)
    return prices.map(({ oemNumber, quantity, deliveryDays, warehouse }) => ({
      oemNumber,
      quantity,
      deliveryDays,
      warehouse,
    }))
  }

  async searchByOem(oem: string): Promise<SupplierSearchResult[]> {
    const rows = this.parseXls()
    const oemLower = oem.toLowerCase()

    const matching = rows.filter(
      (r) =>
        r.article.toLowerCase() === oemLower ||
        r.name.toLowerCase().includes(oemLower),
    )

    return matching.map((row) => {
      const totalStock = this.parseStock(row.totalStock)
      return {
        oemNumber: row.article,
        name: row.name.trim(),
        brand: row.brand,
        price: row.wholesalePrice ? Math.round(row.wholesalePrice * 100) : 0,
        quantity: totalStock,
        deliveryDays: 1,
        warehouse: "Склад",
      }
    })
  }

  async healthCheck(): Promise<boolean> {
    try {
      const rows = this.parseXls()
      return rows.length > 0
    } catch {
      return false
    }
  }

  private buildDescription(row: TireXlsRow, meta: TireMetadata): string {
    const parts: string[] = []
    parts.push(`Шина ${row.brand} ${row.model}`)
    parts.push(`${meta.width}/${meta.height} ${meta.diameter}`)

    const seasonMap = { summer: "Летняя", winter: "Зимняя", allseason: "Всесезонная" }
    parts.push(seasonMap[meta.season])

    if (meta.studded) parts.push("Шипованная")
    if (meta.reinforced) parts.push("Усиленная (C)")
    if (meta.runflat) parts.push("RunFlat")
    if (meta.loadIndex) parts.push(`Индекс нагрузки: ${meta.loadIndex}`)
    if (meta.speedIndex) parts.push(`Индекс скорости: ${meta.speedIndex}`)

    return parts.join(". ")
  }
}