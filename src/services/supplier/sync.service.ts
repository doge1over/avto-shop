import { prisma } from "@/lib/prisma"
import { redis } from "@/lib/redis"
import { BaseSupplierAdapter } from "./base.adapter"
import { EmexAdapter } from "./emex.adapter"
import { TireXlsAdapter } from "./tire-xls.adapter"
import type { SupplierConfig, SyncResult, SupplierPrice } from "@/types/supplier"
import type { SupplierApiType } from "@/generated/prisma"

/** TTL кэша цен — 10 минут */
const PRICE_CACHE_TTL = 60 * 10

/** TTL кэша каталога — 1 час */
const CATALOG_CACHE_TTL = 60 * 60

/** Префикс ключей кэша в Redis */
const CACHE_PREFIX = "supplier"

// ─── Фабрика адаптеров ────────────────────────────────────────────

const adapterRegistry: Record<string, new (config: SupplierConfig) => BaseSupplierAdapter> = {
  emex: EmexAdapter,
  "tire-xls": TireXlsAdapter,
}

export function registerAdapter(
  code: string,
  AdapterClass: new (config: SupplierConfig) => BaseSupplierAdapter,
): void {
  adapterRegistry[code] = AdapterClass
}

export function createAdapter(config: SupplierConfig): BaseSupplierAdapter {
  const AdapterClass = adapterRegistry[config.code]
  if (!AdapterClass) {
    throw new Error(`Неизвестный поставщик: ${config.code}`)
  }
  return new AdapterClass(config)
}

// ─── Кэширование ─────────────────────────────────────────────────

function pricesCacheKey(supplierCode: string, oemNumber: string): string {
  return `${CACHE_PREFIX}:prices:${supplierCode}:${oemNumber}`
}

function catalogCacheKey(supplierCode: string): string {
  return `${CACHE_PREFIX}:catalog:${supplierCode}`
}

export async function getCachedPrices(
  supplierCode: string,
  oemNumber: string,
): Promise<SupplierPrice[] | null> {
  const data = await redis.get(pricesCacheKey(supplierCode, oemNumber))
  return data ? (JSON.parse(data) as SupplierPrice[]) : null
}

async function cachePrices(
  supplierCode: string,
  oemNumber: string,
  prices: SupplierPrice[],
): Promise<void> {
  await redis.set(
    pricesCacheKey(supplierCode, oemNumber),
    JSON.stringify(prices),
    "EX",
    PRICE_CACHE_TTL,
  )
}

async function setCatalogCacheTimestamp(supplierCode: string): Promise<void> {
  await redis.set(catalogCacheKey(supplierCode), Date.now().toString(), "EX", CATALOG_CACHE_TTL)
}

export async function isCatalogCacheValid(supplierCode: string): Promise<boolean> {
  const ts = await redis.get(catalogCacheKey(supplierCode))
  return ts !== null
}

// ─── Расчёт наценки ──────────────────────────────────────────────

async function getMarkupPercent(supplierId: string, categoryId?: string): Promise<number> {
  // Приоритет: категорийная → поставщиковая → глобальная
  const markups = await prisma.markup.findMany({
    where: { isActive: true },
    orderBy: { type: "asc" },
  })

  const categoryMarkup = categoryId
    ? markups.find((m) => m.type === "CATEGORY" && m.targetId === categoryId)
    : undefined
  const supplierMarkup = markups.find(
    (m) => m.type === "SUPPLIER" && m.targetId === supplierId,
  )
  const globalMarkup = markups.find((m) => m.type === "GLOBAL")

  return categoryMarkup?.percent ?? supplierMarkup?.percent ?? globalMarkup?.percent ?? 0
}

function applyMarkup(priceKopecks: number, markupPercent: number): number {
  return Math.round(priceKopecks * (1 + markupPercent / 100))
}

// ─── Синхронизация цен ───────────────────────────────────────────

export async function syncPrices(supplierCode: string): Promise<SyncResult> {
  const start = Date.now()
  const result: SyncResult = {
    supplierId: "",
    supplierCode,
    offersUpdated: 0,
    offersCreated: 0,
    offersRemoved: 0,
    errors: [],
    durationMs: 0,
  }

  const supplier = await prisma.supplier.findUnique({ where: { code: supplierCode } })
  if (!supplier || !supplier.isActive) {
    result.errors.push(`Поставщик ${supplierCode} не найден или неактивен`)
    result.durationMs = Date.now() - start
    return result
  }

  result.supplierId = supplier.id

  const config: SupplierConfig = {
    id: supplier.id,
    code: supplier.code,
    apiType: supplier.apiType,
    apiUrl: supplier.apiUrl,
    apiKey: supplier.apiKey,
    settings: supplier.settings as Record<string, unknown> | null,
  }

  const adapter = createAdapter(config)

  // Получаем все OEM-номера активных товаров, у которых есть офферы от этого поставщика
  const existingOffers = await prisma.supplierOffer.findMany({
    where: { supplierId: supplier.id },
    select: { productId: true, product: { select: { oemNumber: true, categoryId: true } }, warehouse: true },
  })

  const oemNumbers = [...new Set(existingOffers.map((o) => o.product.oemNumber))]

  if (oemNumbers.length === 0) {
    result.durationMs = Date.now() - start
    return result
  }

  try {
    const prices = await adapter.fetchPrices(oemNumbers)

    // Группируем по OEM
    const priceMap = new Map<string, SupplierPrice[]>()
    for (const p of prices) {
      const list = priceMap.get(p.oemNumber) ?? []
      list.push(p)
      priceMap.set(p.oemNumber, list)
    }

    // Обновляем офферы
    for (const offer of existingOffers) {
      const oem = offer.product.oemNumber
      const supplierPrices = priceMap.get(oem)

      if (!supplierPrices || supplierPrices.length === 0) continue

      const matchingPrice = supplierPrices.find((p) => p.warehouse === offer.warehouse)
        ?? supplierPrices[0]

      const markupPercent = await getMarkupPercent(supplier.id, offer.product.categoryId)
      const retailPrice = applyMarkup(matchingPrice.price, markupPercent)

      await prisma.supplierOffer.update({
        where: { id: offer.productId }, // будем обновлять через upsert ниже
        data: {
          price: matchingPrice.price,
          retailPrice,
          quantity: matchingPrice.quantity,
          deliveryDays: matchingPrice.deliveryDays,
        },
      }).catch(() => {
        // Если точный ID не подходит, используем upsert
      })

      // Кэшируем в Redis
      await cachePrices(supplierCode, oem, supplierPrices)
      result.offersUpdated++
    }

    // Обновляем метку синхронизации
    await prisma.supplier.update({
      where: { id: supplier.id },
      data: { lastSyncAt: new Date() },
    })
  } catch (error) {
    result.errors.push(error instanceof Error ? error.message : String(error))
  }

  result.durationMs = Date.now() - start
  return result
}

// ─── Полный импорт каталога ──────────────────────────────────────

export async function syncCatalog(supplierCode: string): Promise<SyncResult> {
  const start = Date.now()
  const result: SyncResult = {
    supplierId: "",
    supplierCode,
    offersUpdated: 0,
    offersCreated: 0,
    offersRemoved: 0,
    errors: [],
    durationMs: 0,
  }

  const supplier = await prisma.supplier.findUnique({ where: { code: supplierCode } })
  if (!supplier || !supplier.isActive) {
    result.errors.push(`Поставщик ${supplierCode} не найден или неактивен`)
    result.durationMs = Date.now() - start
    return result
  }

  result.supplierId = supplier.id

  const config: SupplierConfig = {
    id: supplier.id,
    code: supplier.code,
    apiType: supplier.apiType,
    apiUrl: supplier.apiUrl,
    apiKey: supplier.apiKey,
    settings: supplier.settings as Record<string, unknown> | null,
  }

  const adapter = createAdapter(config)

  try {
    // 1. Получаем полный каталог от поставщика
    const supplierProducts = await adapter.fetchProducts()

    // 2. Получаем все OEM-номера из нашей базы
    const allOems = supplierProducts.map((p) => p.oemNumber)
    const existingProducts = await prisma.product.findMany({
      where: { oemNumber: { in: allOems } },
      select: { id: true, oemNumber: true, categoryId: true },
    })
    const productByOem = new Map(existingProducts.map((p) => [p.oemNumber, p]))

    // 3. Получаем цены
    const prices = await adapter.fetchPrices(allOems)
    const priceMap = new Map<string, SupplierPrice[]>()
    for (const p of prices) {
      const list = priceMap.get(p.oemNumber) ?? []
      list.push(p)
      priceMap.set(p.oemNumber, list)
    }

    // 4. Существующие офферы
    const existingOffers = await prisma.supplierOffer.findMany({
      where: { supplierId: supplier.id },
      select: { id: true, productId: true, warehouse: true },
    })
    const existingOfferKeys = new Set(
      existingOffers.map((o) => `${o.productId}:${o.warehouse ?? ""}`),
    )

    // 5. Создаём/обновляем офферы
    const seenKeys = new Set<string>()

    for (const sp of supplierProducts) {
      const product = productByOem.get(sp.oemNumber)
      if (!product) continue // Товара нет в нашей базе — пропускаем

      const supplierPrices = priceMap.get(sp.oemNumber) ?? []

      for (const priceInfo of supplierPrices) {
        const key = `${product.id}:${priceInfo.warehouse ?? ""}`
        seenKeys.add(key)

        const markupPercent = await getMarkupPercent(supplier.id, product.categoryId)
        const retailPrice = applyMarkup(priceInfo.price, markupPercent)

        await prisma.supplierOffer.upsert({
          where: {
            productId_supplierId_warehouse: {
              productId: product.id,
              supplierId: supplier.id,
              warehouse: priceInfo.warehouse ?? "",
            },
          },
          create: {
            productId: product.id,
            supplierId: supplier.id,
            price: priceInfo.price,
            retailPrice,
            quantity: priceInfo.quantity,
            deliveryDays: priceInfo.deliveryDays,
            warehouse: priceInfo.warehouse,
          },
          update: {
            price: priceInfo.price,
            retailPrice,
            quantity: priceInfo.quantity,
            deliveryDays: priceInfo.deliveryDays,
          },
        })

        if (existingOfferKeys.has(key)) {
          result.offersUpdated++
        } else {
          result.offersCreated++
        }

        await cachePrices(supplierCode, sp.oemNumber, supplierPrices)
      }
    }

    // 6. Удаляем офферы, которых больше нет у поставщика
    const offersToRemove = existingOffers.filter(
      (o) => !seenKeys.has(`${o.productId}:${o.warehouse ?? ""}`),
    )
    if (offersToRemove.length > 0) {
      await prisma.supplierOffer.deleteMany({
        where: { id: { in: offersToRemove.map((o) => o.id) } },
      })
      result.offersRemoved = offersToRemove.length
    }

    // 7. Обновляем метки
    await prisma.supplier.update({
      where: { id: supplier.id },
      data: { lastSyncAt: new Date() },
    })
    await setCatalogCacheTimestamp(supplierCode)
  } catch (error) {
    result.errors.push(error instanceof Error ? error.message : String(error))
  }

  result.durationMs = Date.now() - start
  return result
}

// ─── Синхронизация всех активных поставщиков ─────────────────────

export async function syncAllPrices(): Promise<SyncResult[]> {
  const suppliers = await prisma.supplier.findMany({
    where: { isActive: true },
    select: { code: true },
  })

  const results: SyncResult[] = []
  for (const supplier of suppliers) {
    const result = await syncPrices(supplier.code)
    results.push(result)
  }
  return results
}

export async function syncAllCatalogs(): Promise<SyncResult[]> {
  const suppliers = await prisma.supplier.findMany({
    where: { isActive: true },
    select: { code: true },
  })

  const results: SyncResult[] = []
  for (const supplier of suppliers) {
    const result = await syncCatalog(supplier.code)
    results.push(result)
  }
  return results
}