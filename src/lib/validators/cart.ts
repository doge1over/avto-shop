import { z } from "zod/v4"

export const addToCartSchema = z.object({
  productId: z.string().min(1, "Укажите товар"),
  supplierId: z.string().min(1, "Укажите поставщика"),
  quantity: z.coerce.number().int().min(1, "Минимум 1 шт.").default(1),
})

export const updateCartItemSchema = z.object({
  quantity: z.coerce.number().int().min(1, "Минимум 1 шт."),
})

export const removeCartItemSchema = z.object({
  itemId: z.string().min(1),
})

export type AddToCartInput = z.infer<typeof addToCartSchema>
export type UpdateCartItemInput = z.infer<typeof updateCartItemSchema>