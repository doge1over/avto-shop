import { meiliClient } from "@/lib/meilisearch"
import { prisma } from "@/lib/prisma"

const PRODUCTS_INDEX = "products"

export async function setupSearchIndex() {
  await meiliClient.createIndex(PRODUCTS_INDEX, { primaryKey: "id" }).catch(() => {
    // Индекс уже существует
  })

  const index = meiliClient.index(PRODUCTS_INDEX)

  await index.updateSettings({
    searchableAttributes: ["name", "oemNumber", "crossNumbers", "brand", "categoryName"],
    filterableAttributes: ["categoryId", "brand", "isActive"],
    sortableAttributes: ["name", "createdAt"],
    displayedAttributes: ["id", "name", "slug", "oemNumber", "brand", "categoryName", "categoryId", "images"],
  })
}

export async function indexAllProducts() {
  const products = await prisma.product.findMany({
    include: {
      category: { select: { name: true } },
    },
  })

  const documents = products.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    oemNumber: p.oemNumber,
    crossNumbers: p.crossNumbers,
    brand: p.brand ?? "",
    categoryName: p.category.name,
    categoryId: p.categoryId,
    images: p.images,
    isActive: p.isActive,
  }))

  const index = meiliClient.index(PRODUCTS_INDEX)
  await index.addDocuments(documents)
}

export async function indexProduct(productId: string) {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { category: { select: { name: true } } },
  })

  if (!product) return

  const index = meiliClient.index(PRODUCTS_INDEX)
  await index.addDocuments([
    {
      id: product.id,
      name: product.name,
      slug: product.slug,
      oemNumber: product.oemNumber,
      crossNumbers: product.crossNumbers,
      brand: product.brand ?? "",
      categoryName: product.category.name,
      categoryId: product.categoryId,
      images: product.images,
      isActive: product.isActive,
    },
  ])
}

export async function removeProductFromIndex(productId: string) {
  const index = meiliClient.index(PRODUCTS_INDEX)
  await index.deleteDocument(productId)
}

export async function searchProducts(query: string, options?: {
  filter?: string[]
  limit?: number
  offset?: number
}) {
  const index = meiliClient.index(PRODUCTS_INDEX)
  return index.search(query, {
    filter: ["isActive = true", ...(options?.filter ?? [])],
    limit: options?.limit ?? 20,
    offset: options?.offset ?? 0,
  })
}
