import { Queue, type ConnectionOptions } from "bullmq"

const connection: ConnectionOptions = {
  host: process.env.REDIS_HOST ?? "localhost",
  port: Number(process.env.REDIS_PORT ?? 6379),
}

/** Очередь синхронизации цен (каждые 15 минут) */
export const priceSyncQueue = new Queue("price-sync", { connection })

/** Очередь полного импорта каталога (раз в сутки) */
export const catalogImportQueue = new Queue("catalog-import", { connection })

/** Очередь обновления шин из XML (каждые 4 часа) */
export const tireXmlUpdateQueue = new Queue("tire-xml-update", { connection })

/**
 * Добавить повторяющиеся задачи в очереди.
 * Вызывается один раз при старте воркера.
 */
export async function setupRecurringJobs(): Promise<void> {
  // Синхронизация цен — каждые 15 минут
  await priceSyncQueue.upsertJobScheduler(
    "sync-prices-recurring",
    { every: 15 * 60 * 1000 },
    { name: "sync-all-prices", data: {} },
  )

  // Полный импорт каталога — ежедневно в 03:00
  await catalogImportQueue.upsertJobScheduler(
    "sync-catalog-recurring",
    { pattern: "0 3 * * *" },
    { name: "sync-all-catalogs", data: {} },
  )

  // Обновление шин из XML — каждые 4 часа
  if (process.env.TIRE_SUPPLIER_XML_URL) {
    await tireXmlUpdateQueue.upsertJobScheduler(
      "tire-xml-update-recurring",
      { pattern: "0 */4 * * *" },
      { name: "update-tires-xml", data: { url: process.env.TIRE_SUPPLIER_XML_URL } },
    )
  }
}