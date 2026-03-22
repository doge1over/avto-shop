import { z } from "zod/v4"

export const createOrderSchema = z.object({
  deliveryMethod: z.enum(["PICKUP", "COURIER", "TRANSPORT_COMPANY"]),
  deliveryAddress: z.string().optional(),
  customerName: z.string().min(2, "Минимум 2 символа"),
  customerPhone: z.string().min(10, "Введите номер телефона"),
  customerEmail: z.email("Введите корректный email"),
  comment: z.string().optional(),
}).check((ctx) => {
  if (
    (ctx.value.deliveryMethod === "COURIER" || ctx.value.deliveryMethod === "TRANSPORT_COMPANY") &&
    !ctx.value.deliveryAddress
  ) {
    ctx.issues.push({
      code: "custom",
      message: "Укажите адрес доставки",
      input: ctx.value.deliveryAddress,
      path: ["deliveryAddress"],
    })
  }
})

export type CreateOrderInput = z.infer<typeof createOrderSchema>