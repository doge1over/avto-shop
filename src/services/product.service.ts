import { prisma } from "@/lib/prisma"
import { Prisma } from "@/generated/prisma"
import type { ProductQuery } from "@/lib/validators/product"

export async function getProducts(query: ProductQuery) {
  const { page, limit, categoryId, brand, search, minPrice, maxPrice, modificationId, sortBy } = query

  const where: Prisma.ProductWhereInput = {
    isActive: true,
  }

  if (categoryId) {
    where.categoryId = categoryId
  }

  if (brand) {
    where.brand = brand
  }

  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { oemNumber: { contains: search, mode: "insensitive" } },
      { crossNumbers: { has: search } },
    ]
  }

  if (modificationId) {
    where.vehicles = {
      some: { modificationId },
    }
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    where.offers = {
      some: {
        ...(minPrice !== undefined && { retailPrice: { gte: minPrice } }),
        ...(maxPrice !== undefined && { retailPrice: { lte: maxPrice } }),
      },
    }
  }

  const orderBy: Prisma.ProductOrderByWithRelationInput = (() => {
    switch (sortBy) {
      case "name":
        return { name: "asc" as const }
      case "newest":
        return { createdAt: "desc" as const }
      default:
        return { createdAt: "desc" as const }
    }
  })()

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        offers: {
          where: { quantity: { gt: 0 } },
          orderBy: { retailPrice: "asc" },
          include: {
            supplier: { select: { id: true, name: true } },
          },
        },
      },
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.product.count({ where }),
  ])

  // Дополнительная сортировка по цене (по минимальному офферу)
  if (sortBy === "price_asc" || sortBy === "price_desc") {
    items.sort((a, b) => {
      const priceA = a.offers[0]?.retailPrice ?? Infinity
      const priceB = b.offers[0]?.retailPrice ?? Infinity
      return sortBy === "price_asc" ? priceA - priceB : priceB - priceA
    })
  }

  return {
    items,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  }
}

export async function getProductBySlug(slug: string) {
  return prisma.product.findUnique({
    where: { slug },
    include: {
      category: true,
      offers: {
        where: { quantity: { gt: 0 } },
        orderBy: { retailPrice: "asc" },
        include: {
          supplier: { select: { id: true, name: true } },
        },
      },
      vehicles: {
        include: {
          modification: {
            include: {
              year: {
                include: {
                  model: {
                    include: { make: true },
                  },
                },
              },
            },
          },
        },
      },
    },
  })
}

export async function getProductById(id: string) {
  return prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
      offers: {
        orderBy: { retailPrice: "asc" },
        include: {
          supplier: { select: { id: true, name: true } },
        },
      },
    },
  })
}
