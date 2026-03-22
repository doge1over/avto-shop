import { prisma } from "@/lib/prisma"

export async function getMakes() {
  return prisma.vehicleMake.findMany({
    orderBy: { name: "asc" },
  })
}

export async function getModelsByMake(makeId: string) {
  return prisma.vehicleModel.findMany({
    where: { makeId },
    orderBy: { name: "asc" },
  })
}

export async function getYearsByModel(modelId: string) {
  return prisma.vehicleYear.findMany({
    where: { modelId },
    orderBy: { year: "desc" },
  })
}

export async function getModificationsByYear(yearId: string) {
  return prisma.vehicleModification.findMany({
    where: { yearId },
    orderBy: { name: "asc" },
  })
}

export async function getProductsByModification(modificationId: string) {
  return prisma.product.findMany({
    where: {
      isActive: true,
      vehicles: {
        some: { modificationId },
      },
    },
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
  })
}
