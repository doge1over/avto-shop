/** Характеристики шины, хранятся в Product.metadata */
export interface TireMetadata {
  type: "tire"
  width: number          // Ширина профиля (135, 145, 205...)
  height: number         // Высота профиля (40, 55, 70...)
  diameter: string       // Диаметр (R12, R15, R16...)
  season: "summer" | "winter" | "allseason"
  studded: boolean       // Шипы
  loadIndex: string      // Индекс нагрузки (72, 86...)
  speedIndex: string     // Индекс скорости (T, H, V...)
  reinforced: boolean    // Усиленная (С)
  runflat: boolean       // Технология RunFlat
  model: string          // Модель шины (365, X-Ice North 4...)
}

/** Строка из XLS прайс-листа шин */
export interface TireXlsRow {
  name: string           // Номенклатура
  article: string        // Артикул
  brand: string          // Бренд
  model: string          // Модель
  width: string          // Ширина профиля
  height: string         // Высота профиля
  diameter: string       // Диаметр
  season: string         // Сезонность
  studs: string          // Шипы
  loadIndex: string      // Индекс нагрузки
  speedIndex: string     // Индекс скорости
  reinforced: string     // Усиленная С
  runflat: string        // Технология RunFlat
  wholesalePrice: number | null   // Оптовая цена
  retailPrice: number | null      // Лучшая розничная цена
  smallWholesalePrice: number | null // МелкийОпт цена
  centralWarehouse: number | string | null  // Центральный склад
  remoteWarehouse: number | string | null   // Удалённый склад
  totalStock: number | string | null        // Общий остаток
}