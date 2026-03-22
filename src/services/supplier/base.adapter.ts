import type {
  SupplierConfig,
  SupplierProduct,
  SupplierPrice,
  SupplierAvailability,
  SupplierSearchResult,
} from "@/types/supplier"

/**
 * Абстрактный адаптер поставщика.
 * Каждый поставщик реализует свой адаптер, наследуя этот класс.
 */
export abstract class BaseSupplierAdapter {
  protected config: SupplierConfig

  constructor(config: SupplierConfig) {
    this.config = config
  }

  /** Получить полный каталог товаров */
  abstract fetchProducts(): Promise<SupplierProduct[]>

  /** Получить цены по списку OEM-номеров */
  abstract fetchPrices(oemNumbers: string[]): Promise<SupplierPrice[]>

  /** Получить наличие по списку OEM-номеров */
  abstract fetchAvailability(oemNumbers: string[]): Promise<SupplierAvailability[]>

  /** Поиск по OEM-номеру (включая кросс-номера) */
  abstract searchByOem(oem: string): Promise<SupplierSearchResult[]>

  /** Проверка соединения с API поставщика */
  async healthCheck(): Promise<boolean> {
    try {
      await this.fetchPrices(["TEST-0000"])
      return true
    } catch {
      return false
    }
  }

  get supplierId(): string {
    return this.config.id
  }

  get supplierCode(): string {
    return this.config.code
  }
}