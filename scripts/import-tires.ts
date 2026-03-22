/**
 * Импорт шин из XLS прайс-листа.
 *
 * Использование:
 *   npx tsx scripts/import-tires.ts                        # Импорт из prices001.xls
 *   npx tsx scripts/import-tires.ts --file prices002.xls   # Из другого файла
 *   npx tsx scripts/import-tires.ts --update               # Обновить цены/остатки (без создания новых товаров)
 *   npx tsx scripts/import-tires.ts --dry-run              # Только показать что будет сделано
 */

import * as XLSX from "xlsx"
import * as fs from "fs"
import * as path from "path"
import { PrismaClient } from "../src/generated/prisma"
import type { TireXlsRow, TireMetadata } from "../src/types/tire"

const prisma = new PrismaClient()

const DATA_START_ROW = 5
const SUPPLIER_CODE = "tire-xls"
const BATCH_SIZE = 100

// ─── Парсинг аргументов ──────────────────────────────────────────

const args = process.argv.slice(2)
const fileArg = args.includes("--file")
  ? args[args.indexOf("--file") + 1]
  : "prices001.xls"
const updateOnly = args.includes("--update")
const dryRun = args.includes("--dry-run")

const xlsPath = path.resolve(process.cwd(), fileArg)

// ─── Парсинг XLS ─────────────────────────────────────────────────

function parseXls(filePath: string): TireXlsRow[] {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Файл не найден: ${filePath}`)
  }

  const workbook = XLSX.readFile(filePath)
  const sheet = workbook.Sheets[workbook.SheetNames[0]]
  const raw = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1 })

  const rows: TireXlsRow[] = []
  for (let i = DATA_START_ROW; i < raw.length; i++) {
    const r = raw[i] as (string | number | null | undefined)[]
    if (!r || !r[1]) continue

    rows.push({
      name: String(r[0] ?? "").trim(),
      article: String(r[1] ?? "").trim(),
      brand: String(r[2] ?? "").trim(),
      model: String(r[3] ?? "").trim(),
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

  return rows
}

function parseSeason(season: string): TireMetadata["season"] {
  const s = season.toLowerCase()
  if (s.includes("зимн")) return "winter"
  if (s.includes("летн")) return "summer"
  return "allseason"
}

function parseStock(value: string | number | null | undefined): number {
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

function slugify(text: string): string {
  const map: Record<string, string> = {
    а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "zh",
    з: "z", и: "i", й: "j", к: "k", л: "l", м: "m", н: "n", о: "o",
    п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts",
    ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
  }
  return text
    .toLowerCase()
    .split("")
    .map((char) => map[char] ?? char)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

// ─── Основной импорт ─────────────────────────────────────────────

async function main() {
  console.log(`📁 Файл: ${xlsPath}`)
  console.log(`🔧 Режим: ${updateOnly ? "обновление цен/остатков" : "полный импорт"}`)
  if (dryRun) console.log("🔍 DRY RUN — изменения не будут применены")

  const rows = parseXls(xlsPath)
  console.log(`📊 Распознано строк: ${rows.length}`)

  // Статистика по прайсу
  const brands = new Set(rows.map((r) => r.brand))
  const withPrice = rows.filter((r) => r.wholesalePrice !== null).length
  console.log(`   Брендов: ${brands.size}`)
  console.log(`   С ценой: ${withPrice}, без цены: ${rows.length - withPrice}`)

  if (dryRun) {
    console.log("\n🔍 Dry run завершён. Используйте без --dry-run для импорта.")
    return
  }

  // 1. Создаём/находим категории
  console.log("\n📂 Создание категорий...")
  const tiresCategory = await prisma.category.upsert({
    where: { slug: "shiny" },
    create: { name: "Шины", slug: "shiny", sortOrder: 10 },
    update: {},
  })

  const summerCategory = await prisma.category.upsert({
    where: { slug: "shiny-letnie" },
    create: { name: "Летние шины", slug: "shiny-letnie", parentId: tiresCategory.id, sortOrder: 1 },
    update: {},
  })

  const winterCategory = await prisma.category.upsert({
    where: { slug: "shiny-zimnie" },
    create: { name: "Зимние шины", slug: "shiny-zimnie", parentId: tiresCategory.id, sortOrder: 2 },
    update: {},
  })

  const allseasonCategory = await prisma.category.upsert({
    where: { slug: "shiny-vsesezonnye" },
    create: { name: "Всесезонные шины", slug: "shiny-vsesezonnye", parentId: tiresCategory.id, sortOrder: 3 },
    update: {},
  })

  const categoryMap: Record<string, string> = {
    summer: summerCategory.id,
    winter: winterCategory.id,
    allseason: allseasonCategory.id,
  }

  console.log("   ✅ Категории готовы")

  // 2. Создаём/находим поставщика
  console.log("\n🏢 Настройка поставщика...")
  const supplier = await prisma.supplier.upsert({
    where: { code: SUPPLIER_CODE },
    create: {
      name: "Поставщик шин (XLS прайс)",
      code: SUPPLIER_CODE,
      apiType: "EXCEL_IMPORT",
      isActive: true,
      settings: { xlsPath: fileArg },
    },
    update: {
      settings: { xlsPath: fileArg },
      lastSyncAt: new Date(),
    },
  })
  console.log(`   ✅ Поставщик: ${supplier.name} (${supplier.id})`)

  // 3. Получаем глобальную наценку
  const globalMarkup = await prisma.markup.findFirst({
    where: { type: "GLOBAL", isActive: true },
  })
  const markupPercent = globalMarkup?.percent ?? 30
  console.log(`   📈 Наценка: ${markupPercent}%`)

  // 4. Импорт товаров
  console.log("\n🔄 Импорт товаров...")

  let created = 0
  let updated = 0
  let offersCreated = 0
  let offersUpdated = 0
  let skipped = 0
  let errors = 0

  // Предзагрузка существующих товаров по артикулам для ускорения
  const existingArticles = args.includes("--update")
    ? new Map(
        (await prisma.product.findMany({
          where: { oemNumber: { in: rows.map((r) => r.article) } },
          select: { id: true, oemNumber: true },
        })).map((p) => [p.oemNumber, p.id]),
      )
    : new Map<string, string>()

  // Обрабатываем батчами
  for (let batch = 0; batch < rows.length; batch += BATCH_SIZE) {
    const batchRows = rows.slice(batch, batch + BATCH_SIZE)

    for (const row of batchRows) {
      try {
        if (!row.article || !row.brand) {
          skipped++
          continue
        }

        const season = parseSeason(row.season)
        const categoryId = categoryMap[season]

        const metadata: TireMetadata = {
          type: "tire",
          width: parseInt(row.width, 10) || 0,
          height: parseInt(row.height, 10) || 0,
          diameter: row.diameter,
          season,
          studded: row.studs === "Ш" || row.studs.toLowerCase().includes("шип"),
          loadIndex: row.loadIndex,
          speedIndex: row.speedIndex,
          reinforced: row.reinforced === "ДА" || row.reinforced === "C",
          runflat: row.runflat === "ДА",
          model: row.model,
        }

        const slug = slugify(`shina-${row.brand}-${row.model}-${row.width}-${row.height}-${row.diameter}-${row.article}`)

        if (updateOnly) {
          // Только обновляем цены и остатки существующих товаров
          const existingId = existingArticles.get(row.article)
          if (!existingId) {
            skipped++
            continue
          }

          await upsertOffers(existingId, supplier.id, row, markupPercent)
          offersUpdated++
          updated++
        } else {
          // Полный импорт: создаём товар + офферы
          const product = await prisma.product.upsert({
            where: { slug },
            create: {
              name: row.name,
              slug,
              description: buildDescription(row, metadata),
              oemNumber: row.article,
              crossNumbers: [],
              brand: row.brand,
              images: [],
              metadata: metadata as unknown as Record<string, unknown>,
              categoryId,
            },
            update: {
              name: row.name,
              description: buildDescription(row, metadata),
              brand: row.brand,
              metadata: metadata as unknown as Record<string, unknown>,
              isActive: true,
            },
          })

          // Определяем создание или обновление
          if (existingArticles.has(row.article)) {
            updated++
          } else {
            created++
            existingArticles.set(row.article, product.id)
          }

          await upsertOffers(product.id, supplier.id, row, markupPercent)
          offersCreated++
        }
      } catch (err) {
        errors++
        if (errors <= 10) {
          console.error(`   ❌ Ошибка [${row.article}]: ${err instanceof Error ? err.message : err}`)
        }
      }
    }

    // Прогресс
    const processed = Math.min(batch + BATCH_SIZE, rows.length)
    if (processed % 1000 === 0 || processed === rows.length) {
      console.log(`   ... обработано ${processed}/${rows.length}`)
    }
  }

  // 5. Обновляем метку синхронизации
  await prisma.supplier.update({
    where: { id: supplier.id },
    data: { lastSyncAt: new Date() },
  })

  // Итоги
  console.log("\n📊 Результаты:")
  console.log(`   Создано товаров: ${created}`)
  console.log(`   Обновлено товаров: ${updated}`)
  console.log(`   Офферов создано/обновлено: ${offersCreated + offersUpdated}`)
  console.log(`   Пропущено: ${skipped}`)
  console.log(`   Ошибок: ${errors}`)
  console.log("\n✅ Импорт завершён!")
}

async function upsertOffers(
  productId: string,
  supplierId: string,
  row: TireXlsRow,
  markupPercent: number,
): Promise<void> {
  const wholesalePrice = row.wholesalePrice
  if (!wholesalePrice) return

  const priceKopecks = Math.round(wholesalePrice * 100)
  const retailPriceKopecks = Math.round(priceKopecks * (1 + markupPercent / 100))

  const centralStock = parseStock(row.centralWarehouse)
  const remoteStock = parseStock(row.remoteWarehouse)
  const totalStock = parseStock(row.totalStock)

  // Если есть данные по складам — создаём отдельные офферы
  if (centralStock > 0) {
    await prisma.supplierOffer.upsert({
      where: {
        productId_supplierId_warehouse: {
          productId,
          supplierId,
          warehouse: "Центральный склад",
        },
      },
      create: {
        productId,
        supplierId,
        price: priceKopecks,
        retailPrice: retailPriceKopecks,
        quantity: centralStock,
        deliveryDays: 1,
        warehouse: "Центральный склад",
      },
      update: {
        price: priceKopecks,
        retailPrice: retailPriceKopecks,
        quantity: centralStock,
        deliveryDays: 1,
      },
    })
  }

  if (remoteStock > 0) {
    await prisma.supplierOffer.upsert({
      where: {
        productId_supplierId_warehouse: {
          productId,
          supplierId,
          warehouse: "Удалённый склад",
        },
      },
      create: {
        productId,
        supplierId,
        price: priceKopecks,
        retailPrice: retailPriceKopecks,
        quantity: remoteStock,
        deliveryDays: 3,
        warehouse: "Удалённый склад",
      },
      update: {
        price: priceKopecks,
        retailPrice: retailPriceKopecks,
        quantity: remoteStock,
        deliveryDays: 3,
      },
    })
  }

  // Если нет данных по отдельным складам — общий оффер
  if (centralStock === 0 && remoteStock === 0 && totalStock > 0) {
    await prisma.supplierOffer.upsert({
      where: {
        productId_supplierId_warehouse: {
          productId,
          supplierId,
          warehouse: "Склад",
        },
      },
      create: {
        productId,
        supplierId,
        price: priceKopecks,
        retailPrice: retailPriceKopecks,
        quantity: totalStock,
        deliveryDays: 2,
        warehouse: "Склад",
      },
      update: {
        price: priceKopecks,
        retailPrice: retailPriceKopecks,
        quantity: totalStock,
        deliveryDays: 2,
      },
    })
  }
}

function buildDescription(row: TireXlsRow, meta: TireMetadata): string {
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

main()
  .catch((e) => {
    console.error("💥 Критическая ошибка:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })