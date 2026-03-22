import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { isValidWebhookEvent } from "@/lib/yookassa"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    if (!isValidWebhookEvent(body)) {
      return NextResponse.json(
        { error: "Invalid webhook payload" },
        { status: 400 }
      )
    }

    const { event, object: payment } = body
    const orderNumber = payment.metadata?.order_number

    if (!orderNumber) {
      return NextResponse.json(
        { error: "Missing order_number in metadata" },
        { status: 400 }
      )
    }

    const order = await prisma.order.findUnique({
      where: { orderNumber },
    })

    if (!order) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      )
    }

    switch (event) {
      case "payment.succeeded": {
        await prisma.order.update({
          where: { id: order.id },
          data: {
            paymentStatus: "PAID",
            paymentId: payment.id,
            status: "CONFIRMED",
          },
        })
        // TODO: отправить email подтверждение
        // TODO: Telegram-уведомление админу
        break
      }

      case "payment.canceled": {
        await prisma.order.update({
          where: { id: order.id },
          data: {
            paymentStatus: "FAILED",
            paymentId: payment.id,
          },
        })
        break
      }

      case "refund.succeeded": {
        await prisma.order.update({
          where: { id: order.id },
          data: {
            paymentStatus: "REFUNDED",
            status: "REFUNDED",
          },
        })
        break
      }
    }

    // ЮKassa ожидает 200 OK
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}