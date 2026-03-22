import { BaseSupplierAdapter } from "./base.adapter"
import type {
  SupplierProduct,
  SupplierPrice,
  SupplierAvailability,
  SupplierSearchResult,
} from "@/types/supplier"

/**
 * Адаптер для поставщика Emex (пример REST API поставщика).
 *
 * В реальном проекте замените URL-ы и формат ответа на актуальные
 * из документации конкретного поставщика.
 */
export class EmexAdapter extends BaseSupplierAdapter {
  private get baseUrl(): string {
    return this.config.apiUrl ?? ""
  }

  private get apiKey(): string {
    return this.config.apiKey ?? ""
  }

  private async request<T>(path: string, params?: Record<string, string>): Promise<T> {
    const url = new URL(path, this.baseUrl)
    if (params) {
      for (const [key, value] of Object.entries(params)) {
        url.searchParams.set(key, value)
      }
    }

    const response = await fetch(url.toString(), {
      headers: {
        "Authorization": `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
    })

    if (!response.ok) {
      throw new Error(`Emex API error: ${response.status} ${response.statusText}`)
    }

    return response.json() as Promise<T>
  }

  async fetchProducts(): Promise<SupplierProduct[]> {
    interface EmexProduct {
      detailNum: string
      name: string
      makeName: string
      description?: string
      weight?: number
      replacements?: string[]
      groupCode?: string
    }

    const data = await this.request<{ items: EmexProduct[] }>("/api/v1/catalog")

    return data.items.map((item) => ({
      oemNumber: item.detailNum,
      name: item.name,
      brand: item.makeName,
      description: item.description,
      weight: item.weight,
      crossNumbers: item.replacements,
      categoryCode: item.groupCode,
    }))
  }

  async fetchPrices(oemNumbers: string[]): Promise<SupplierPrice[]> {
    interface EmexPrice {
      detailNum: string
      price: number
      available: number
      deliveryDays: number
      warehouse?: string
    }

    const results: SupplierPrice[] = []

    // Запрашиваем пачками по 50
    const batchSize = 50
    for (let i = 0; i < oemNumbers.length; i += batchSize) {
      const batch = oemNumbers.slice(i, i + batchSize)
      const data = await this.request<{ items: EmexPrice[] }>("/api/v1/prices", {
        detailNums: batch.join(","),
      })

      for (const item of data.items) {
        results.push({
          oemNumber: item.detailNum,
          price: Math.round(item.price * 100), // Переводим в копейки
          quantity: item.available,
          deliveryDays: item.deliveryDays,
          warehouse: item.warehouse,
        })
      }
    }

    return results
  }

  async fetchAvailability(oemNumbers: string[]): Promise<SupplierAvailability[]> {
    interface EmexAvail {
      detailNum: string
      available: number
      warehouse?: string
      deliveryDays: number
    }

    const data = await this.request<{ items: EmexAvail[] }>("/api/v1/availability", {
      detailNums: oemNumbers.join(","),
    })

    return data.items.map((item) => ({
      oemNumber: item.detailNum,
      quantity: item.available,
      warehouse: item.warehouse,
      deliveryDays: item.deliveryDays,
    }))
  }

  async searchByOem(oem: string): Promise<SupplierSearchResult[]> {
    interface EmexSearchItem {
      detailNum: string
      name: string
      makeName: string
      price: number
      available: number
      deliveryDays: number
      warehouse?: string
      replacements?: string[]
    }

    const data = await this.request<{ items: EmexSearchItem[] }>("/api/v1/search", {
      number: oem,
    })

    return data.items.map((item) => ({
      oemNumber: item.detailNum,
      name: item.name,
      brand: item.makeName,
      price: Math.round(item.price * 100),
      quantity: item.available,
      deliveryDays: item.deliveryDays,
      warehouse: item.warehouse,
      crossNumbers: item.replacements,
    }))
  }
}