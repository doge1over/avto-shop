import { Worker } from "bullmq"
import type { ConnectionOptions } from "bullmq"
import { syncAllCatalogs, syncCatalog } from "@/services/supplier/sync.service"

const connection: ConnectionOptions = {
  host: process.env.REDIS_HOST ?? "localhost",
  port: Number(process.env.REDIS_PORT ?? 6379),
}

interface CatalogImportJobData {
  supplierCode?: string
}

const worker = new Worker<CatalogImportJobData>(
  "catalog-import",
  async (job) => {
    console.log(`[catalog-import] Начало задачи ${job.name} (${job.id})`)

    if (job.data.supplierCode) {
      const result = await syncCatalog(job.data.supplierCode)
      console.log(
        `[catalog-import] ${result.supplierCode}: создано ${result.offersCreated}, обновлено ${result.offersUpdated}, удалено ${result.offersRemoved} за ${result.durationMs}ms`,
      )
      if (result.errors.length > 0) {
        console.error(`[catalog-import] Ошибки:`, result.errors)
      }
      return result
    }

    const results = await syncAllCatalogs()
    for (const result of results) {
      console.log(
        `[catalog-import] ${result.supplierCode}: +${result.offersCreated} / ~${result.offersUpdated} / -${result.offersRemoved} за ${result.durationMs}ms`,
      )
      if (result.errors.length > 0) {
        console.error(`[catalog-import] ${result.supplierCode} ошибки:`, result.errors)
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
  console.error(`[catalog-import] Задача ${job?.id} завершилась с ошибкой:`, err.message)
})

worker.on("completed", (job) => {
  console.log(`[catalog-import] Задача ${job.id} завершена`)
})

export default worker