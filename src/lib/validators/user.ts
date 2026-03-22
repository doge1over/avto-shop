import { z } from "zod/v4"

export const loginSchema = z.object({
  email: z.email("Введите корректный email"),
  password: z.string().min(6, "Минимум 6 символов"),
})

export const registerSchema = z.object({
  name: z.string().min(2, "Минимум 2 символа"),
  email: z.email("Введите корректный email"),
  phone: z.string().optional(),
  password: z.string().min(6, "Минимум 6 символов"),
  confirmPassword: z.string().min(6, "Минимум 6 символов"),
}).check(
  (ctx) => {
    if (ctx.value.password !== ctx.value.confirmPassword) {
      ctx.issues.push({
        code: "custom",
        message: "Пароли не совпадают",
        input: ctx.value.confirmPassword,
        path: ["confirmPassword"],
      })
    }
  }
)

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
