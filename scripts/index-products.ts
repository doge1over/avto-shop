import { setupSearchIndex, indexAllProducts } from "../src/services/search.service"

async function main() {
  console.log("📦 Настройка индекса Meilisearch...")
  await setupSearchIndex()
  console.log("✅ Индекс настроен")

  console.log("📥 Индексация товаров...")
  await indexAllProducts()
  console.log("✅ Товары проиндексированы")
}

main().catch((e) => {
  console.error("Ошибка:", e)
  process.exit(1)
})
