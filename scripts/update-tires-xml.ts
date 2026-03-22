/**
 * Обновление прайс-листа шин из XML-фида поставщика.
 *
 * Стратегия обновления:
 * 1. Скачивает XML с сайта поставщика
 * 2. Парсит XML → тот же формат TireXlsRow
 * 3. Обновляет цены и остатки существующих товаров
 * 4. Создаёт новые товары, если появились
 * 5. Деактивирует товары, которых больше нет в фиде
 *
 * Использование:
 *   npx tsx scripts/update-tires-xml.ts                              # Из URL в .env
 *   npx tsx scripts/update-tires-xml.ts --url https://example.com/feed.xml
 *   npx tsx scripts/update-tires-xml.ts --file local-feed.xml        # Из локального файла
 *   npx tsx scripts/update-tires-xml.ts --dry-run                    # Показать без применения
 *
 * Переменные окружения:
 *   TIRE_SUPPLIER_XML_URL="https://supplier-site.ru/export/prices.xml"
 *   TIRE_SUPPLIER_LOGIN="Autobox2022"
 *   TIRE_SUPPLIER_PASSWORD="Autobox2022"
 *
 * Автоматический запуск (cron):
 *   Добавьте в BullMQ или системный cron:
 *   0 */4 * * *  cd /path/to/avto-shop && npx tsx scripts/update-tires-xml.ts
 *
 * ─── Поддерживаемые форматы XML ─────────────────────────────────
 *
 * Формат 1: Типичный YML (Яндекс.Маркет):
 *   <yml_catalog>
 *     <shop>
 *       <offers>
 *         <offer id="123">
 *           <name>Шина Kama 365 135/80 R12 72T</name>
 *           <vendorCode>1150037</vendorCode>
 *           <vendor>Kama</vendor>
 *           <model>365</model>
 *           <price>2667</price>
 *           <param name="Ширина профиля">135</param>
 *           <param name="Высота профиля">80</param>
 *           <param name="Диаметр">R12</param>
 *           <param name="Сезонность">летние</param>
 *           <param name="Шипы">нет</param>
 *           <param name="Индекс нагрузки">72</param>
 *           <param name="Индекс скорости">T</param>
 *           <outlets>
 *             <outlet id="central" instock="40"/>
 *             <outlet id="remote" instock="10"/>
 *           </outlets>
 *         </offer>
 *       </offers>
 *     </shop>
 *   </yml_catalog>
 *
 * Формат 2: Простой XML:
 *   <products>
 *     <product>
 *       <article>1150037</article>
 *       <name>135/80 R12 Kama 365 (241) 72T</name>
 *       <brand>Kama</brand>
 *       <model>365</model>
 *       <price>2667</price>
 *       <retail_price>3287</retail_price>
 *       <width>135</width>
 *       <height>80</height>
 *       <diameter>R12</diameter>
 *       <season>летние</season>
 *       <studs>нет</studs>
 *       <load_index>72</load_index>
 *       <speed_index>T</speed_index>
 *       <stock_central>40</stock_central>
 *       <stock_remote>10</stock_remote>
 *     </product>
 *   </products>
 */

import * as fs from "fs"
import * as path from "path"
import { PrismaClient } from "../src/generated/prisma"
import type { TireMetadata } from "../src/types/tire"

const prisma = new PrismaClient()

const SUPPLIER_CODE = "tire-xls"

// ─── Парсинг аргументов ──────────────────────────────────────────

const args = process.argv.slice(2)
const dryRun = args.includes("--dry-run")
const urlArg = args.includes("--url")
  ? args[args.indexOf("--url") + 1]
  : process.env.TIRE_SUPPLIER_XML_URL
const fileArg = args.includes("--file")
  ? args[args.indexOf("--file") + 1]
  : null

// ─── XML-парсинг ─────────────────────────────────────────────────

interface ParsedTire {
  article: string
  name: string
  brand: string
  model: string
  width: number
  height: number
  diameter: string
  season: "summer" | "winter" | "allseason"
  studded: boolean
  loadIndex: string
  speedIndex: string
  reinforced: boolean
  runflat: boolean
  wholesalePrice: number | null
  retailPrice: number | null
  centralStock: number
  remoteStock: number
  totalStock: number
}

function getTagContent(xml: string, tag: string): string {
  const regex = new RegExp(`<${tag}[^>]*>([^<]*)</${tag}>`, "i")
  const match = xml.match(regex)
  return match ? match[1].trim() : ""
}

function getAttr(xml: string, attr: string): string {
  const regex = new RegExp(`${attr}="([^"]*)"`, "i")
  const match = xml.match(regex)
  return match ? match[1].trim() : ""
}

function getParamValue(offerXml: string, paramName: string): string {
  const regex = new RegExp(`<param[^>]*name="${paramName}"[^>]*>([^<]*)</param>`, "i")
  const match = offerXml.match(regex)
  return match ? match[1].trim() : ""
}

function parseSeason(s: string): "summer" | "winter" | "allseason" {
  const lower = s.toLowerCase()
  if (lower.includes("зимн") || lower === "winter") return "winter"
  if (lower.includes("летн") || lower === "summer") return "summer"
  return "allseason"
}

function parseXmlFeed(xml: string): ParsedTire[] {
  const tires: ParsedTire[] = []

  // Определяем формат
  if (xml.includes("<yml_catalog") || xml.includes("<offers>")) {
    // YML формат
    const offerRegex = /<offer\b[^>]*>([\s\S]*?)<\/offer>/gi
    let match
    while ((match = offerRegex.exec(xml)) !== null) {
      const offer = match[1]

      const article = getTagContent(offer, "vendorCode") || getAttr(match[0], "id")
      if (!article) continue

      const width = parseInt(getParamValue(offer, "Ширина профиля") || getParamValue(offer, "width"), 10) || 0
      const height = parseInt(getParamValue(offer, "Высота профиля") || getParamValue(offer, "height"), 10) || 0
      const diameter = getParamValue(offer, "Диаметр") || getParamValue(offer, "diameter") || ""
      const seasonStr = getParamValue(offer, "Сезонность") || getParamValue(offer, "season") || ""
      const studsStr = getParamValue(offer, "Шипы") || getParamValue(offer, "studs") || ""

      // Парсим остатки из outlets
      let centralStock = 0
      let remoteStock = 0
      const outletRegex = /<outlet[^>]*id="([^"]*)"[^>]*instock="(\d+)"[^>]*\/?>/gi
      let outletMatch
      while ((outletMatch = outletRegex.exec(offer)) !== null) {
        const outletId = outletMatch[1].toLowerCase()
        const stock = parseInt(outletMatch[2], 10)
        if (outletId.includes("central") || outletId === "1") centralStock += stock
        else remoteStock += stock
      }

      // Или из тегов count/stock
      if (centralStock === 0 && remoteStock === 0) {
        const countStr = getTagContent(offer, "count") || getTagContent(offer, "stock")
        const totalFromTag = parseInt(countStr, 10) || 0
        centralStock = totalFromTag
      }

      const priceStr = getTagContent(offer, "price")

      tires.push({
        article,
        name: getTagContent(offer, "name"),
        brand: getTagContent(offer, "vendor") || getTagContent(offer, "brand"),
        model: getTagContent(offer, "model"),
        width,
        height,
        diameter,
        season: parseSeason(seasonStr),
        studded: studsStr === "Ш" || studsStr.toLowerCase().includes("шип") || studsStr.toLowerCase() === "да",
        loadIndex: getParamValue(offer, "Индекс нагрузки") || getParamValue(offer, "load_index") || "",
        speedIndex: getParamValue(offer, "Индекс скорости") || getParamValue(offer, "speed_index") || "",
        reinforced: (getParamValue(offer, "Усиленная") || "").includes("ДА"),
        runflat: (getParamValue(offer, "RunFlat") || "").includes("ДА"),
        wholesalePrice: priceStr ? parseFloat(priceStr) : null,
        retailPrice: null,
        centralStock,
        remoteStock,
        totalStock: centralStock + remoteStock,
      })
    }
  } else if (xml.includes("<products>") || xml.includes("<product>")) {
    // Простой XML формат
    const productRegex = /<product\b[^>]*>([\s\S]*?)<\/product>/gi
    let match
    while ((match = productRegex.exec(xml)) !== null) {
      const p = match[1]

      const article = getTagContent(p, "article") || getTagContent(p, "vendor_code")
      if (!article) continue

      const width = parseInt(getTagContent(p, "width"), 10) || 0
      const height = parseInt(getTagContent(p, "height"), 10) || 0

      const centralStock = parseInt(getTagContent(p, "stock_central") || "0", 10)
      const remoteStock = parseInt(getTagContent(p, "stock_remote") || "0", 10)
      const totalStockTag = parseInt(getTagContent(p, "stock") || getTagContent(p, "quantity") || "0", 10)

      const priceStr = getTagContent(p, "price")
      const retailPriceStr = getTagContent(p, "retail_price")

      tires.push({
        article,
        name: getTagContent(p, "name"),
        brand: getTagContent(p, "brand") || getTagContent(p, "vendor"),
        model: getTagContent(p, "model"),
        width,
        height,
        diameter: getTagContent(p, "diameter"),
        season: parseSeason(getTagContent(p, "season")),
        studded: getTagContent(p, "studs") === "Ш" || getTagContent(p, "studs").toLowerCase().includes("шип"),
        loadIndex: getTagContent(p, "load_index"),
        speedIndex: getTagContent(p, "speed_index"),
        reinforced: getTagContent(p, "reinforced") === "ДА",
        runflat: getTagContent(p, "runflat") === "ДА",
        wholesalePrice: priceStr ? parseFloat(priceStr) : null,
        retailPrice: retailPriceStr ? parseFloat(retailPriceStr) : null,
        centralStock,
        remoteStock,
        totalStock: centralStock + remoteStock || totalStockTag,
      })
    }
  }

  return tires
}

// ─── Загрузка XML ────────────────────────────────────────────────

async function fetchXml(): Promise<string> {
  if (fileArg) {
    const filePath = path.isAbsolute(fileArg) ? fileArg : path.resolve(process.cwd(), fileArg)
    if (!fs.existsSync(filePath)) throw new Error(`Файл не найден: ${filePath}`)
    return fs.readFileSync(filePath, "utf-8")
  }

  if (!urlArg) {
    throw new Error(
      "Укажите URL через --url или переменную TIRE_SUPPLIER_XML_URL в .env\n" +
      "Пример: npx tsx scripts/update-tires-xml.ts --url https://supplier.ru/feed.xml",
    )
  }

  const login = process.env.TIRE_SUPPLIER_LOGIN
  const password = process.env.TIRE_SUPPLIER_PASSWORD

  console.log(`📥 Скачиваем XML: ${urlArg}`)
  if (login) console.log(`   🔑 Авторизация: ${login}`)

  const headers: Record<string, string> = {
    "Accept": "application/xml, text/xml, */*",
    "User-Agent": "AvtoShop/1.0",
  }

  // Basic Auth
  if (login && password) {
    headers["Authorization"] = "Basic " + Buffer.from(`${login}:${password}`).toString("base64")
  }

  const response = await fetch(urlArg, {
    headers,
    signal: AbortSignal.timeout(120_000),
    redirect: "follow",
  })

  if (!response.ok) {
    const body = await response.text().catch(() => "")
    throw new Error(`HTTP ${response.status}: ${response.statusText}\n${body.slice(0, 500)}`)
  }

  const contentType = response.headers.get("content-type") ?? ""
  console.log(`   📄 Content-Type: ${contentType}`)

  return response.text()
}

// ─── Slug ────────────────────────────────────────────────────────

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

// ─── Основная логика обновления ──────────────────────────────────

async function main() {
  console.log("🔄 Обновление прайс-листа шин из XML")
  if (dryRun) console.log("🔍 DRY RUN\n")

  const xml = await fetchXml()
  console.log(`📦 XML загружен: ${(xml.length / 1024).toFixed(0)} KB`)

  const tires = parseXmlFeed(xml)
  console.log(`📊 Распознано позиций: ${tires.length}`)

  if (tires.length === 0) {
    console.log("⚠️  Нет позиций в фиде. Проверьте формат XML.")
    return
  }

  const brands = new Set(tires.map((t) => t.brand))
  console.log(`   Брендов: ${brands.size}`)

  if (dryRun) {
    console.log("\n🔍 Пример первых 5 позиций:")
    for (const t of tires.slice(0, 5)) {
      console.log(`   ${t.article} | ${t.brand} ${t.model} | ${t.width}/${t.height} ${t.diameter} | ${t.wholesalePrice} руб. | stock: ${t.totalStock}`)
    }
    console.log("\nDry run завершён.")
    return
  }

  // Находим поставщика
  const supplier = await prisma.supplier.findUnique({ where: { code: SUPPLIER_CODE } })
  if (!supplier) {
    console.log("❌ Поставщик не найден. Сначала запустите import-tires.ts для первичного импорта.")
    return
  }

  // Категории
  const categoryMap: Record<string, string> = {}
  for (const season of ["summer", "winter", "allseason"] as const) {
    const slugMap = { summer: "shiny-letnie", winter: "shiny-zimnie", allseason: "shiny-vsesezonnye" }
    const cat = await prisma.category.findUnique({ where: { slug: slugMap[season] } })
    if (cat) categoryMap[season] = cat.id
  }

  // Наценка
  const globalMarkup = await prisma.markup.findFirst({ where: { type: "GLOBAL", isActive: true } })
  const markupPercent = globalMarkup?.percent ?? 30

  // Предзагрузка существующих товаров
  const articles = tires.map((t) => t.article)
  const existingProducts = await prisma.product.findMany({
    where: { oemNumber: { in: articles } },
    select: { id: true, oemNumber: true },
  })
  const productByArticle = new Map(existingProducts.map((p) => [p.oemNumber, p.id]))

  let updated = 0
  let created = 0
  let offersUpserted = 0
  let errors = 0
  const seenArticles = new Set<string>()

  for (const tire of tires) {
    try {
      seenArticles.add(tire.article)
      const categoryId = categoryMap[tire.season]
      if (!categoryId) continue

      let productId = productByArticle.get(tire.article)

      const metadata: TireMetadata = {
        type: "tire",
        width: tire.width,
        height: tire.height,
        diameter: tire.diameter,
        season: tire.season,
        studded: tire.studded,
        loadIndex: tire.loadIndex,
        speedIndex: tire.speedIndex,
        reinforced: tire.reinforced,
        runflat: tire.runflat,
        model: tire.model,
      }

      if (!productId) {
        // Новый товар
        const slug = slugify(`shina-${tire.brand}-${tire.model}-${tire.width}-${tire.height}-${tire.diameter}-${tire.article}`)
        const desc = `Шина ${tire.brand} ${tire.model}. ${tire.width}/${tire.height} ${tire.diameter}. ${tire.season === "winter" ? "Зимняя" : tire.season === "summer" ? "Летняя" : "Всесезонная"}${tire.studded ? ". Шипованная" : ""}`

        const product = await prisma.product.create({
          data: {
            name: tire.name,
            slug,
            description: desc,
            oemNumber: tire.article,
            crossNumbers: [],
            brand: tire.brand,
            images: [],
            metadata: metadata as unknown as Record<string, unknown>,
            categoryId,
          },
        })
        productId = product.id
        productByArticle.set(tire.article, productId)
        created++
      } else {
        // Обновляем metadata
        await prisma.product.update({
          where: { id: productId },
          data: {
            metadata: metadata as unknown as Record<string, unknown>,
            isActive: true,
          },
        })
        updated++
      }

      // Upsert офферов
      if (tire.wholesalePrice) {
        const priceKopecks = Math.round(tire.wholesalePrice * 100)
        const retailKopecks = Math.round(priceKopecks * (1 + markupPercent / 100))

        const upsertOffer = async (warehouse: string, quantity: number, days: number) => {
          if (quantity <= 0) return
          await prisma.supplierOffer.upsert({
            where: {
              productId_supplierId_warehouse: { productId: productId!, supplierId: supplier.id, warehouse },
            },
            create: { productId: productId!, supplierId: supplier.id, price: priceKopecks, retailPrice: retailKopecks, quantity, deliveryDays: days, warehouse },
            update: { price: priceKopecks, retailPrice: retailKopecks, quantity, deliveryDays: days },
          })
          offersUpserted++
        }

        if (tire.centralStock > 0) await upsertOffer("Центральный склад", tire.centralStock, 1)
        if (tire.remoteStock > 0) await upsertOffer("Удалённый склад", tire.remoteStock, 3)
        if (tire.centralStock === 0 && tire.remoteStock === 0 && tire.totalStock > 0) {
          await upsertOffer("Склад", tire.totalStock, 2)
        }
      }
    } catch (err) {
      errors++
      if (errors <= 5) console.error(`   ❌ [${tire.article}]: ${err instanceof Error ? err.message : err}`)
    }

    if ((updated + created) % 1000 === 0 && (updated + created) > 0) {
      console.log(`   ... обработано ${updated + created}/${tires.length}`)
    }
  }

  // Деактивация товаров, которых нет в фиде
  const missingProducts = existingProducts.filter((p) => !seenArticles.has(p.oemNumber))
  if (missingProducts.length > 0) {
    await prisma.product.updateMany({
      where: { id: { in: missingProducts.map((p) => p.id) } },
      data: { isActive: false },
    })
    console.log(`   🔇 Деактивировано товаров (нет в фиде): ${missingProducts.length}`)
  }

  // Обновляем метку
  await prisma.supplier.update({
    where: { id: supplier.id },
    data: { lastSyncAt: new Date() },
  })

  console.log("\n📊 Результаты:")
  console.log(`   Новых товаров: ${created}`)
  console.log(`   Обновлено: ${updated}`)
  console.log(`   Офферов upsert: ${offersUpserted}`)
  console.log(`   Ошибок: ${errors}`)
  console.log("\n✅ Обновление завершено!")
}

main()
  .catch((e) => {
    console.error("💥 Ошибка:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })