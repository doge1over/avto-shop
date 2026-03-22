import { Worker } from "bullmq"
import { execSync } from "child_process"

const connection = {
  host: process.env.REDIS_HOST ?? "localhost",
  port: Number(process.env.REDIS_PORT ?? 6379),
}

new Worker(
  "tire-xml-update",
  async (job) => {
    const url = job.data.url || process.env.TIRE_SUPPLIER_XML_URL
    if (!url) {
      console.log("[tire-xml-update] URL не настроен, пропуск")
      return { skipped: true }
    }

    console.log(`[tire-xml-update] Начинаем обновление из ${url}`)
    const start = Date.now()

    try {
      const result = execSync(
        `npx tsx scripts/update-tires-xml.ts --url "${url}"`,
        { encoding: "utf-8", timeout: 5 * 60 * 1000 },
      )
      console.log(result)

      const duration = Date.now() - start
      console.log(`[tire-xml-update] Завершено за ${(duration / 1000).toFixed(1)}с`)
      return { success: true, durationMs: duration }
    } catch (error) {
      console.error("[tire-xml-update] Ошибка:", error instanceof Error ? error.message : error)
      throw error
    }
  },
  { connection, concurrency: 1 },
)

console.log("🔄 Tire XML update worker запущен")