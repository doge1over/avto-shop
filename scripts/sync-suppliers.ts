/**
 * Ручной запуск синхронизации поставщиков.
 *
 * Использование:
 *   npx tsx scripts/sync-suppliers.ts                    # Все поставщики — цены
 *   npx tsx scripts/sync-suppliers.ts --catalog          # Все поставщики — полный каталог
 *   npx tsx scripts/sync-suppliers.ts --code emex        # Конкретный поставщик — цены
 *   npx tsx scripts/sync-suppliers.ts --code emex --catalog  # Конкретный — каталог
 */
import { syncAllPrices, syncAllCatalogs, syncPrices, syncCatalog } from "@/services/supplier/sync.service"

async function main() {
  const args = process.argv.slice(2)
  const isCatalog = args.includes("--catalog")
  const codeIdx = args.indexOf("--code")
  const supplierCode = codeIdx !== -1 ? args[codeIdx + 1] : undefined

  console.log("=== Синхронизация поставщиков ===")
  console.log(`Режим: ${isCatalog ? "полный каталог" : "обновление цен"}`)
  if (supplierCode) {
    console.log(`Поставщик: ${supplierCode}`)
  }
  console.log()

  if (supplierCode) {
    const result = isCatalog
      ? await syncCatalog(supplierCode)
      : await syncPrices(supplierCode)

    console.log(`Результат для ${result.supplierCode}:`)
    console.log(`  Создано: ${result.offersCreated}`)
    console.log(`  Обновлено: ${result.offersUpdated}`)
    console.log(`  Удалено: ${result.offersRemoved}`)
    console.log(`  Время: ${result.durationMs}ms`)
    if (result.errors.length > 0) {
      console.log(`  Ошибки:`, result.errors)
    }
  } else {
    const results = isCatalog ? await syncAllCatalogs() : await syncAllPrices()

    for (const result of results) {
      console.log(`${result.supplierCode}:`)
      console.log(`  Создано: ${result.offersCreated}`)
      console.log(`  Обновлено: ${result.offersUpdated}`)
      console.log(`  Удалено: ${result.offersRemoved}`)
      console.log(`  Время: ${result.durationMs}ms`)
      if (result.errors.length > 0) {
        console.log(`  Ошибки:`, result.errors)
      }
      console.log()
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Ошибка:", err)
    process.exit(1)
  })