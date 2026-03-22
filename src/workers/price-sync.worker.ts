import { Worker } from "bullmq"
import type { ConnectionOptions } from "bullmq"
import { syncAllPrices, syncPrices } from "@/services/supplier/sync.service"

const connection: ConnectionOptions = {
  host: process.env.REDIS_HOST ?? "localhost",
  port: Number(process.env.REDIS_PORT ?? 6379),
}

interface PriceSyncJobData {
  supplierCode?: string
}

const worker = new Worker<PriceSyncJobData>(
  "price-sync",
  async (job) => {
    console.log(`[price-sync] Начало задачи ${job.name} (${job.id})`)

    if (job.data.supplierCode) {
      // Синхронизация конкретного поставщика
      const result = await syncPrices(job.data.supplierCode)
      console.log(
        `[price-sync] ${result.supplierCode}: обновлено ${result.offersUpdated} офферов за ${result.durationMs}ms`,
      )
      if (result.errors.length > 0) {
        console.error(`[price-sync] Ошибки:`, result.errors)
      }
      return result
    }

    // Синхронизация всех активных поставщиков
    const results = await syncAllPrices()
    for (const result of results) {
      console.log(
        `[price-sync] ${result.supplierCode}: обновлено ${result.offersUpdated} за ${result.durationMs}ms`,
      )
      if (result.errors.length > 0) {
        console.error(`[price-sync] ${result.supplierCode} ошибки:`, result.errors)
      }
    }
    return results
  },
  {
    connection,
    concurrency: 1,
  },
)

worker.on("failed", (job, err) => {
  console.error(`[price-sync] Задача ${job?.id} завершилась с ошибкой:`, err.message)
})

worker.on("completed", (job) => {
  console.log(`[price-sync] Задача ${job.id} завершена`)
})

export default worker