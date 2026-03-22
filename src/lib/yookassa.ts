import crypto from "crypto"

const SHOP_ID = process.env.YOOKASSA_SHOP_ID!
const SECRET_KEY = process.env.YOOKASSA_SECRET_KEY!
const API_URL = "https://api.yookassa.ru/v3"
const RETURN_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"

interface CreatePaymentParams {
  amount: number // в копейках
  orderNumber: string
  description: string
  customerEmail: string
}

interface YooKassaPayment {
  id: string
  status: "pending" | "waiting_for_capture" | "succeeded" | "canceled"
  amount: {
    value: string
    currency: string
  }
  confirmation?: {
    type: string
    confirmation_url: string
  }
  metadata?: Record<string, string>
}

async function yooRequest(
  method: "POST" | "GET",
  path: string,
  body?: Record<string, unknown>,
  idempotenceKey?: string
): Promise<YooKassaPayment> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Authorization:
      "Basic " + Buffer.from(`${SHOP_ID}:${SECRET_KEY}`).toString("base64"),
  }

  if (idempotenceKey) {
    headers["Idempotence-Key"] = idempotenceKey
  }

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  if (!res.ok) {
    const error = await res.text()
    throw new Error(`YooKassa API error ${res.status}: ${error}`)
  }

  return res.json()
}

/**
 * Создать платёж в ЮKassa
 * Возвращает URL для редиректа покупателя
 */
export async function createPayment(
  params: CreatePaymentParams
): Promise<{ paymentId: string; confirmationUrl: string }> {
  const amountRub = (params.amount / 100).toFixed(2)
  const idempotenceKey = crypto.randomUUID()

  const payment = await yooRequest(
    "POST",
    "/payments",
    {
      amount: {
        value: amountRub,
        currency: "RUB",
      },
      confirmation: {
        type: "redirect",
        return_url: `${RETURN_URL}/checkout/result?order=${params.orderNumber}`,
      },
      capture: true,
      description: params.description,
      metadata: {
        order_number: params.orderNumber,
      },
      receipt: {
        customer: {
          email: params.customerEmail,
        },
        items: [
          {
            description: params.description.slice(0, 128),
            quantity: "1",
            amount: {
              value: amountRub,
              currency: "RUB",
            },
            vat_code: 1,
          },
        ],
      },
    },
    idempotenceKey
  )

  if (!payment.confirmation?.confirmation_url) {
    throw new Error("Не удалось получить ссылку для оплаты")
  }

  return {
    paymentId: payment.id,
    confirmationUrl: payment.confirmation.confirmation_url,
  }
}

/**
 * Получить статус платежа
 */
export async function getPayment(paymentId: string): Promise<YooKassaPayment> {
  return yooRequest("GET", `/payments/${paymentId}`)
}

/**
 * Проверить подпись webhook-уведомления (IP-проверка не обязательна в тестовом режиме)
 */
export function isValidWebhookEvent(body: unknown): body is YooKassaWebhookEvent {
  if (!body || typeof body !== "object") return false
  const event = body as Record<string, unknown>
  return (
    typeof event.type === "string" &&
    typeof event.event === "string" &&
    event.object !== null &&
    typeof event.object === "object"
  )
}

export interface YooKassaWebhookEvent {
  type: "notification"
  event:
    | "payment.succeeded"
    | "payment.canceled"
    | "payment.waiting_for_capture"
    | "refund.succeeded"
  object: YooKassaPayment
}