import type { SupplierApiType } from "@/generated/prisma"

/** Товар, полученный от поставщика */
export interface SupplierProduct {
  oemNumber: string
  name: string
  brand: string
  description?: string
  weight?: number
  crossNumbers?: string[]
  categoryCode?: string
}

/** Цена от поставщика */
export interface SupplierPrice {
  oemNumber: string
  price: number       // Закупочная цена в копейках
  quantity: number
  deliveryDays: number
  warehouse?: string
}

/** Наличие у поставщика */
export interface SupplierAvailability {
  oemNumber: string
  quantity: number
  warehouse?: string
  deliveryDays: number
}

/** Результат поиска у поставщика */
export interface SupplierSearchResult {
  oemNumber: string
  name: string
  brand: string
  price: number
  quantity: number
  deliveryDays: number
  warehouse?: string
  crossNumbers?: string[]
}

/** Конфигурация адаптера поставщика */
export interface SupplierConfig {
  id: string
  code: string
  apiType: SupplierApiType
  apiUrl?: string | null
  apiKey?: string | null
  settings?: Record<string, unknown> | null
}

/** Результат синхронизации */
export interface SyncResult {
  supplierId: string
  supplierCode: string
  offersUpdated: number
  offersCreated: number
  offersRemoved: number
  errors: string[]
  durationMs: number
}