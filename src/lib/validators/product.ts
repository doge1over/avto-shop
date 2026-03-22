import { z } from "zod/v4"

export const productQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  categoryId: z.string().optional(),
  brand: z.string().optional(),
  search: z.string().optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
  modificationId: z.string().optional(),
  sortBy: z.enum(["price_asc", "price_desc", "name", "newest"]).default("newest"),
})

export const productCreateSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().optional(),
  oemNumber: z.string().min(1),
  crossNumbers: z.array(z.string()).default([]),
  brand: z.string().optional(),
  weight: z.number().optional(),
  images: z.array(z.string()).default([]),
  categoryId: z.string().min(1),
  isActive: z.boolean().default(true),
})

export const productUpdateSchema = productCreateSchema.partial()

export type ProductQuery = z.infer<typeof productQuerySchema>
export type ProductCreate = z.infer<typeof productCreateSchema>
