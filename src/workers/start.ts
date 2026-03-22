/**
 * Точка входа для запуска всех BullMQ-воркеров.
 * Запуск: npx tsx src/workers/start.ts
 */
import { setupRecurringJobs } from "./queue"

// Импортируем воркеры — они регистрируются при импорте
import "./price-sync.worker"
import "./catalog-import.worker"
import "./tire-xml-update.worker"

async function main() {
  console.log("[workers] Запуск воркеров...")
  await setupRecurringJobs()
  console.log("[workers] Повторяющиеся задачи настроены")
  console.log("[workers] price-sync: каждые 15 минут")
  console.log("[workers] catalog-import: ежедневно в 03:00")
  if (process.env.TIRE_SUPPLIER_XML_URL) {
    console.log("[workers] tire-xml-update: каждые 4 часа")
  }
  console.log("[workers] Воркеры запущены и ожидают задачи")
}

main().catch((err) => {
  console.error("[workers] Ошибка запуска:", err)
  process.exit(1)
})