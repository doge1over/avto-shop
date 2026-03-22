import { PrismaClient } from "../src/generated/prisma"

const prisma = new PrismaClient()

async function main() {
  console.log("🌱 Начинаем заполнение базы данных...")

  // ==================== СПРАВОЧНИК АВТОМОБИЛЕЙ ====================

  const vehicleData = [
    {
      make: "Toyota",
      slug: "toyota",
      models: [
        {
          name: "Camry",
          slug: "camry",
          years: [
            {
              year: 2020,
              modifications: [
                { name: "2.5L 4-цил., АКПП", engine: "2AR-FE" },
                { name: "3.5L V6, АКПП", engine: "2GR-FKS" },
              ],
            },
            {
              year: 2021,
              modifications: [
                { name: "2.5L 4-цил., АКПП", engine: "2AR-FE" },
                { name: "3.5L V6, АКПП", engine: "2GR-FKS" },
              ],
            },
            {
              year: 2022,
              modifications: [
                { name: "2.5L 4-цил., АКПП", engine: "2AR-FE" },
                { name: "2.5L Hybrid, e-CVT", engine: "A25A-FXS" },
              ],
            },
          ],
        },
        {
          name: "RAV4",
          slug: "rav4",
          years: [
            {
              year: 2020,
              modifications: [
                { name: "2.0L 4-цил., CVT", engine: "M20A-FKS" },
                { name: "2.5L Hybrid, e-CVT", engine: "A25A-FXS" },
              ],
            },
            {
              year: 2021,
              modifications: [
                { name: "2.0L 4-цил., CVT", engine: "M20A-FKS" },
                { name: "2.5L Hybrid, e-CVT", engine: "A25A-FXS" },
              ],
            },
          ],
        },
        {
          name: "Corolla",
          slug: "corolla",
          years: [
            {
              year: 2020,
              modifications: [
                { name: "1.6L 4-цил., CVT", engine: "1ZR-FE" },
                { name: "2.0L 4-цил., CVT", engine: "M20A-FKS" },
              ],
            },
            {
              year: 2021,
              modifications: [
                { name: "1.6L 4-цил., CVT", engine: "1ZR-FE" },
                { name: "2.0L 4-цил., CVT", engine: "M20A-FKS" },
              ],
            },
          ],
        },
      ],
    },
    {
      make: "Hyundai",
      slug: "hyundai",
      models: [
        {
          name: "Solaris",
          slug: "solaris",
          years: [
            {
              year: 2020,
              modifications: [
                { name: "1.4L 4-цил., МКПП", engine: "G4LC" },
                { name: "1.6L 4-цил., АКПП", engine: "G4FC" },
              ],
            },
            {
              year: 2021,
              modifications: [
                { name: "1.4L 4-цил., МКПП", engine: "G4LC" },
                { name: "1.6L 4-цил., АКПП", engine: "G4FC" },
              ],
            },
          ],
        },
        {
          name: "Creta",
          slug: "creta",
          years: [
            {
              year: 2021,
              modifications: [
                { name: "1.6L 4-цил., МКПП", engine: "G4FG" },
                { name: "2.0L 4-цил., АКПП", engine: "G4NA" },
              ],
            },
            {
              year: 2022,
              modifications: [
                { name: "1.6L 4-цил., МКПП", engine: "G4FG" },
                { name: "2.0L 4-цил., АКПП", engine: "G4NA" },
              ],
            },
          ],
        },
        {
          name: "Tucson",
          slug: "tucson",
          years: [
            {
              year: 2022,
              modifications: [
                { name: "2.0L 4-цил., АКПП", engine: "G4NA" },
                { name: "2.5L 4-цил., АКПП", engine: "G4KN" },
              ],
            },
          ],
        },
      ],
    },
    {
      make: "Kia",
      slug: "kia",
      models: [
        {
          name: "Rio",
          slug: "rio",
          years: [
            {
              year: 2020,
              modifications: [
                { name: "1.4L 4-цил., МКПП", engine: "G4LC" },
                { name: "1.6L 4-цил., АКПП", engine: "G4FC" },
              ],
            },
            {
              year: 2021,
              modifications: [
                { name: "1.4L 4-цил., МКПП", engine: "G4LC" },
                { name: "1.6L 4-цил., АКПП", engine: "G4FC" },
              ],
            },
          ],
        },
        {
          name: "Sportage",
          slug: "sportage",
          years: [
            {
              year: 2022,
              modifications: [
                { name: "2.0L 4-цил., АКПП", engine: "G4NA" },
                { name: "2.5L 4-цил., АКПП", engine: "G4KN" },
              ],
            },
          ],
        },
      ],
    },
    {
      make: "Volkswagen",
      slug: "volkswagen",
      models: [
        {
          name: "Polo",
          slug: "polo",
          years: [
            {
              year: 2020,
              modifications: [
                { name: "1.6L MPI, АКПП", engine: "CWVA" },
              ],
            },
            {
              year: 2021,
              modifications: [
                { name: "1.6L MPI, АКПП", engine: "CWVA" },
              ],
            },
          ],
        },
        {
          name: "Tiguan",
          slug: "tiguan",
          years: [
            {
              year: 2021,
              modifications: [
                { name: "1.4L TSI, DSG", engine: "CZDA" },
                { name: "2.0L TSI, DSG", engine: "CZPA" },
              ],
            },
          ],
        },
      ],
    },
    {
      make: "Lada",
      slug: "lada",
      models: [
        {
          name: "Vesta",
          slug: "vesta",
          years: [
            {
              year: 2020,
              modifications: [
                { name: "1.6L 16V, МКПП", engine: "21129" },
                { name: "1.6L 16V, CVT", engine: "21129" },
                { name: "1.8L 16V, МКПП", engine: "21179" },
              ],
            },
            {
              year: 2022,
              modifications: [
                { name: "1.6L 16V, МКПП", engine: "21129" },
                { name: "1.6L 16V, CVT", engine: "21129" },
              ],
            },
          ],
        },
        {
          name: "Granta",
          slug: "granta",
          years: [
            {
              year: 2020,
              modifications: [
                { name: "1.6L 8V, МКПП", engine: "11186" },
                { name: "1.6L 16V, АКПП", engine: "21127" },
              ],
            },
          ],
        },
      ],
    },
  ]

  // Сохраняем ID модификаций для привязки товаров
  const modificationIds: string[] = []

  for (const makeData of vehicleData) {
    const make = await prisma.vehicleMake.create({
      data: {
        name: makeData.make,
        slug: makeData.slug,
      },
    })

    for (const modelData of makeData.models) {
      const model = await prisma.vehicleModel.create({
        data: {
          name: modelData.name,
          slug: modelData.slug,
          makeId: make.id,
        },
      })

      for (const yearData of modelData.years) {
        const year = await prisma.vehicleYear.create({
          data: {
            year: yearData.year,
            modelId: model.id,
          },
        })

        for (const modData of yearData.modifications) {
          const mod = await prisma.vehicleModification.create({
            data: {
              name: modData.name,
              engine: modData.engine,
              yearId: year.id,
            },
          })
          modificationIds.push(mod.id)
        }
      }
    }
  }

  console.log(`✅ Справочник автомобилей: ${vehicleData.length} марок, ${modificationIds.length} модификаций`)

  // ==================== КАТЕГОРИИ ====================

  const engineCategory = await prisma.category.create({
    data: { name: "Двигатель", slug: "dvigatel", sortOrder: 1 },
  })
  const brakeCategory = await prisma.category.create({
    data: { name: "Тормозная система", slug: "tormoznaya-sistema", sortOrder: 2 },
  })
  const suspensionCategory = await prisma.category.create({
    data: { name: "Подвеска", slug: "podveska", sortOrder: 3 },
  })
  const filtersCategory = await prisma.category.create({
    data: { name: "Фильтры", slug: "filtry", sortOrder: 4 },
  })
  const electricCategory = await prisma.category.create({
    data: { name: "Электрика", slug: "elektrika", sortOrder: 5 },
  })
  const bodyCategory = await prisma.category.create({
    data: { name: "Кузов", slug: "kuzov", sortOrder: 6 },
  })

  // Подкатегории
  const oilFilters = await prisma.category.create({
    data: { name: "Масляные фильтры", slug: "maslyanye-filtry", parentId: filtersCategory.id, sortOrder: 1 },
  })
  const airFilters = await prisma.category.create({
    data: { name: "Воздушные фильтры", slug: "vozdushnye-filtry", parentId: filtersCategory.id, sortOrder: 2 },
  })
  const brakeDiscs = await prisma.category.create({
    data: { name: "Тормозные диски", slug: "tormoznye-diski", parentId: brakeCategory.id, sortOrder: 1 },
  })
  const brakePads = await prisma.category.create({
    data: { name: "Тормозные колодки", slug: "tormoznye-kolodki", parentId: brakeCategory.id, sortOrder: 2 },
  })

  console.log("✅ Категории созданы")

  // ==================== ПОСТАВЩИК ====================

  const supplier = await prisma.supplier.create({
    data: {
      name: "АвтоОптТорг",
      code: "AOT",
      apiType: "REST_API",
      apiUrl: "https://api.example.com/v1",
      isActive: true,
    },
  })

  console.log("✅ Поставщик создан")

  // ==================== ТОВАРЫ ====================

  const products = [
    {
      name: "Фильтр масляный Toyota 04152-YZZA1",
      slug: "filtr-maslyanyj-toyota-04152-yzza1",
      description: "Оригинальный масляный фильтр для Toyota Camry, RAV4, Corolla. Обеспечивает надёжную фильтрацию моторного масла.",
      oemNumber: "04152-YZZA1",
      crossNumbers: ["04152-40060", "04152-YZZA6"],
      brand: "Toyota",
      weight: 0.3,
      categoryId: oilFilters.id,
      images: [],
    },
    {
      name: "Фильтр воздушный Toyota 17801-21060",
      slug: "filtr-vozdushnyj-toyota-17801-21060",
      description: "Воздушный фильтр для Toyota Camry, Corolla. Эффективная очистка воздуха, поступающего в двигатель.",
      oemNumber: "17801-21060",
      crossNumbers: ["17801-0D060", "17801-0T040"],
      brand: "Toyota",
      weight: 0.25,
      categoryId: airFilters.id,
      images: [],
    },
    {
      name: "Колодки тормозные передние Toyota 04465-33471",
      slug: "kolodki-tormoznye-perednie-toyota-04465-33471",
      description: "Оригинальные передние тормозные колодки для Toyota Camry. Высокая эффективность торможения.",
      oemNumber: "04465-33471",
      crossNumbers: ["04465-33470", "04465-06200"],
      brand: "Toyota",
      weight: 1.2,
      categoryId: brakePads.id,
      images: [],
    },
    {
      name: "Диск тормозной передний Toyota 43512-33130",
      slug: "disk-tormoznoj-perednij-toyota-43512-33130",
      description: "Передний тормозной диск для Toyota Camry. Вентилируемый, диаметр 296мм.",
      oemNumber: "43512-33130",
      crossNumbers: ["43512-33131", "43512-06140"],
      brand: "Toyota",
      weight: 8.5,
      categoryId: brakeDiscs.id,
      images: [],
    },
    {
      name: "Фильтр масляный Hyundai/Kia 26300-35530",
      slug: "filtr-maslyanyj-hyundai-kia-26300-35530",
      description: "Оригинальный масляный фильтр для Hyundai Solaris, Creta, Kia Rio, Sportage.",
      oemNumber: "26300-35530",
      crossNumbers: ["26300-35504", "26300-35503"],
      brand: "Hyundai/Kia",
      weight: 0.3,
      categoryId: oilFilters.id,
      images: [],
    },
    {
      name: "Колодки тормозные передние Hyundai 58101-H5A00",
      slug: "kolodki-tormoznye-perednie-hyundai-58101-h5a00",
      description: "Оригинальные передние тормозные колодки для Hyundai Solaris, Kia Rio.",
      oemNumber: "58101-H5A00",
      crossNumbers: ["58101-H5A10"],
      brand: "Hyundai/Kia",
      weight: 1.0,
      categoryId: brakePads.id,
      images: [],
    },
    {
      name: "Фильтр воздушный Hyundai 28113-H5000",
      slug: "filtr-vozdushnyj-hyundai-28113-h5000",
      description: "Воздушный фильтр для Hyundai Solaris, Kia Rio.",
      oemNumber: "28113-H5000",
      crossNumbers: ["28113-H5100"],
      brand: "Hyundai/Kia",
      weight: 0.2,
      categoryId: airFilters.id,
      images: [],
    },
    {
      name: "Фильтр масляный VW/Skoda 04E115561H",
      slug: "filtr-maslyanyj-vw-skoda-04e115561h",
      description: "Масляный фильтр для Volkswagen Polo, Tiguan, Skoda Rapid.",
      oemNumber: "04E115561H",
      crossNumbers: ["04E115561T", "04E115561A"],
      brand: "VAG",
      weight: 0.25,
      categoryId: oilFilters.id,
      images: [],
    },
    {
      name: "Фильтр масляный Lada 21080-1012005-08",
      slug: "filtr-maslyanyj-lada-21080-1012005-08",
      description: "Масляный фильтр для Lada Vesta, Granta.",
      oemNumber: "21080-1012005-08",
      crossNumbers: ["2108-1012005"],
      brand: "Lada",
      weight: 0.3,
      categoryId: oilFilters.id,
      images: [],
    },
    {
      name: "Амортизатор передний Toyota 48510-80453",
      slug: "amortizator-perednij-toyota-48510-80453",
      description: "Передний амортизатор для Toyota Camry (XV70). Газовый, однотрубный.",
      oemNumber: "48510-80453",
      crossNumbers: ["48510-80450"],
      brand: "Toyota",
      weight: 3.5,
      categoryId: suspensionCategory.id,
      images: [],
    },
  ]

  // Привязка товаров к модификациям (первые 4 — Toyota, 5-7 — Hyundai/Kia, 8 — VW, 9 — Lada, 10 — Toyota)
  // Берём первые N модификаций Toyota
  const toyotaMods = modificationIds.slice(0, 14) // Toyota модификации
  const hyundaiMods = modificationIds.slice(14, 24) // Hyundai модификации
  const kiaMods = modificationIds.slice(24, 28) // Kia модификации
  const vwMods = modificationIds.slice(28, 31) // VW модификации
  const ladaMods = modificationIds.slice(31) // Lada модификации

  const productVehicleMap: Record<number, string[]> = {
    0: toyotaMods, // масляный фильтр Toyota
    1: toyotaMods, // воздушный фильтр Toyota
    2: toyotaMods.slice(0, 6), // колодки Camry
    3: toyotaMods.slice(0, 6), // диски Camry
    4: [...hyundaiMods, ...kiaMods], // масляный Hyundai/Kia
    5: [...hyundaiMods.slice(0, 4), ...kiaMods.slice(0, 2)], // колодки Hyundai/Kia
    6: [...hyundaiMods.slice(0, 4), ...kiaMods.slice(0, 2)], // воздушный Hyundai/Kia
    7: vwMods, // масляный VW
    8: ladaMods, // масляный Lada
    9: toyotaMods.slice(0, 6), // амортизатор Camry
  }

  for (let i = 0; i < products.length; i++) {
    const product = await prisma.product.create({
      data: products[i],
    })

    // Привязка к модификациям
    const mods = productVehicleMap[i] ?? []
    for (const modId of mods) {
      await prisma.productVehicle.create({
        data: {
          productId: product.id,
          modificationId: modId,
        },
      })
    }

    // Офферы от поставщика (цены в копейках — нет, в схеме Float, значит в рублях по факту)
    // Но по конвенции: храним в копейках. Используем целые числа.
    const basePrice = [35000, 28000, 250000, 480000, 32000, 220000, 25000, 38000, 18000, 650000][i]
    const markup = 1.3 // 30% наценка

    await prisma.supplierOffer.create({
      data: {
        productId: product.id,
        supplierId: supplier.id,
        price: basePrice,
        retailPrice: Math.round(basePrice * markup),
        quantity: Math.floor(Math.random() * 50) + 5,
        deliveryDays: Math.floor(Math.random() * 5) + 1,
        warehouse: "Москва",
      },
    })
  }

  console.log(`✅ Товары: ${products.length} шт. с офферами`)

  // ==================== ГЛОБАЛЬНАЯ НАЦЕНКА ====================

  await prisma.markup.create({
    data: {
      type: "GLOBAL",
      percent: 30,
      isActive: true,
    },
  })

  console.log("✅ Наценка настроена")
  console.log("🎉 Seed завершён!")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
