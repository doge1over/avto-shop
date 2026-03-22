"use client"

import Link from "next/link"
import {
  Cog, CircleDot, RectangleHorizontal, Bike, Truck,
  Gauge, Ruler, CircleDashed, Snowflake, Sun, CloudSun,
  Pin, Zap, Weight, Palette, Wrench, Search, Car,
} from "lucide-react"

/** Определение разделов каталога */
const catalogSections = [
  {
    id: "parts",
    label: "Запчасти",
    href: "/parts",
    icon: Cog,
    columns: [
      {
        title: "Подбор",
        items: [
          { label: "По автомобилю", href: "/parts?mode=vehicle", icon: Car },
          { label: "По OEM / артикулу", href: "/parts?mode=oem", icon: Search },
        ],
      },
      {
        title: "Категории",
        items: [
          { label: "Двигатель", href: "/parts?category=dvigatel" },
          { label: "Тормозная система", href: "/parts?category=tormoznaya-sistema" },
          { label: "Подвеска", href: "/parts?category=podveska" },
          { label: "Фильтры", href: "/parts?category=filtry" },
          { label: "Электрика", href: "/parts?category=elektrika" },
          { label: "Кузов", href: "/parts?category=kuzov" },
        ],
      },
      {
        title: "Популярные бренды",
        items: [
          { label: "Toyota", href: "/parts?brand=toyota" },
          { label: "Hyundai / Kia", href: "/parts?brand=hyundai-kia" },
          { label: "Volkswagen", href: "/parts?brand=volkswagen" },
          { label: "Lada / ВАЗ", href: "/parts?brand=lada" },
          { label: "BMW", href: "/parts?brand=bmw" },
          { label: "Mercedes-Benz", href: "/parts?brand=mercedes" },
        ],
      },
    ],
  },
  {
    id: "tyres",
    label: "Шины",
    href: "/tyres",
    icon: CircleDot,
    columns: [
      {
        title: "По параметрам",
        items: [
          { label: "Ширина", href: "/tyres?filter=width", icon: Ruler },
          { label: "Высота профиля", href: "/tyres?filter=height", icon: Gauge },
          { label: "Диаметр", href: "/tyres?filter=diameter", icon: CircleDashed },
        ],
      },
      {
        title: "По сезону",
        items: [
          { label: "Летние", href: "/tyres?season=summer", icon: Sun },
          { label: "Зимние шипованные", href: "/tyres?season=winter-studded", icon: Snowflake },
          { label: "Зимние нешипованные", href: "/tyres?season=winter", icon: Snowflake },
          { label: "Всесезонные", href: "/tyres?season=allseason", icon: CloudSun },
        ],
      },
      {
        title: "Особенности",
        items: [
          { label: "RunFlat", href: "/tyres?runflat=true", icon: Zap },
          { label: "С шипами", href: "/tyres?spikes=true", icon: Pin },
          { label: "Cargo (C)", href: "/tyres?cargo=true", icon: Truck },
          { label: "Разноширокие", href: "/tyres?staggered=true", icon: Ruler },
        ],
      },
    ],
  },
  {
    id: "wheels",
    label: "Диски",
    href: "/wheels",
    icon: RectangleHorizontal,
    columns: [
      {
        title: "По параметрам",
        items: [
          { label: "Диаметр", href: "/wheels?filter=diameter", icon: CircleDashed },
          { label: "Ширина", href: "/wheels?filter=width", icon: Ruler },
          { label: "PCD (разболтовка)", href: "/wheels?filter=pcd", icon: Wrench },
          { label: "ET (вылет)", href: "/wheels?filter=et", icon: Gauge },
          { label: "DIA (ступица)", href: "/wheels?filter=dia", icon: CircleDot },
        ],
      },
      {
        title: "Тип дисков",
        items: [
          { label: "Литые", href: "/wheels?type=alloy" },
          { label: "Штампованные", href: "/wheels?type=steel" },
          { label: "Кованые", href: "/wheels?type=forged" },
        ],
      },
      {
        title: "Популярные бренды",
        items: [
          { label: "Replay", href: "/wheels?brand=replay" },
          { label: "СКАД", href: "/wheels?brand=skad" },
          { label: "K&K", href: "/wheels?brand=kk" },
          { label: "Vossen", href: "/wheels?brand=vossen" },
        ],
      },
    ],
  },
  {
    id: "moto",
    label: "Мотошины",
    href: "/moto",
    icon: Bike,
    columns: [
      {
        title: "По размеру",
        items: [
          { label: "Все размеры", href: "/moto" },
          { label: "120/70", href: "/moto?size=120-70" },
          { label: "180/55", href: "/moto?size=180-55" },
          { label: "190/50", href: "/moto?size=190-50" },
        ],
      },
      {
        title: "Популярные бренды",
        items: [
          { label: "Michelin", href: "/moto?brand=michelin" },
          { label: "Pirelli", href: "/moto?brand=pirelli" },
          { label: "Bridgestone", href: "/moto?brand=bridgestone" },
          { label: "Metzeler", href: "/moto?brand=metzeler" },
          { label: "Dunlop", href: "/moto?brand=dunlop" },
        ],
      },
    ],
  },
  {
    id: "truck",
    label: "Грузовые",
    href: "/truck",
    icon: Truck,
    columns: [
      {
        title: "По размеру",
        items: [
          { label: "Все размеры", href: "/truck" },
          { label: "315/80 R22.5", href: "/truck?size=315-80-r22.5" },
          { label: "295/80 R22.5", href: "/truck?size=295-80-r22.5" },
          { label: "385/65 R22.5", href: "/truck?size=385-65-r22.5" },
        ],
      },
      {
        title: "По оси",
        items: [
          { label: "Рулевая", href: "/truck?axle=steer", icon: Gauge },
          { label: "Ведущая", href: "/truck?axle=drive", icon: Cog },
          { label: "Прицепная", href: "/truck?axle=trailer", icon: Weight },
        ],
      },
      {
        title: "Бренды",
        items: [
          { label: "Continental", href: "/truck?brand=continental" },
          { label: "Michelin", href: "/truck?brand=michelin" },
          { label: "Bridgestone", href: "/truck?brand=bridgestone" },
          { label: "Cordiant", href: "/truck?brand=cordiant" },
        ],
      },
    ],
  },
] as const

interface MegaMenuProps {
  activeSection: string | null
  onEnter: (id: string) => void
  onLeave: () => void
}

export function MegaMenu({ activeSection, onEnter, onLeave }: MegaMenuProps) {
  return (
    <>
      {/* Вкладки разделов */}
      {catalogSections.map((section) => (
        <div
          key={section.id}
          className="relative"
          onMouseEnter={() => onEnter(section.id)}
          onMouseLeave={onLeave}
        >
          <Link
            href={section.href}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-medium transition-colors ${
              activeSection === section.id
                ? "bg-white/20 text-white"
                : "text-white/90 hover:bg-white/15 hover:text-white"
            }`}
          >
            <section.icon className="h-4 w-4" />
            {section.label}
          </Link>
        </div>
      ))}

      {/* Выпадающее меню */}
      {activeSection && (
        <div
          className="absolute left-0 top-full z-50 w-full"
          onMouseEnter={() => onEnter(activeSection)}
          onMouseLeave={onLeave}
        >
          <div className="border-t border-white/10 bg-white shadow-[0_4px_16px_rgba(0,0,0,0.16)]">
            <div className="mx-auto max-w-7xl px-4 py-6">
              {(() => {
                const section = catalogSections.find((s) => s.id === activeSection)
                if (!section) return null
                return (
                  <div className="grid grid-cols-3 gap-8">
                    {section.columns.map((column) => (
                      <div key={column.title}>
                        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#9E9E9E]">
                          {column.title}
                        </h3>
                        <ul className="space-y-1">
                          {column.items.map((item) => (
                            <li key={item.label}>
                              <Link
                                href={item.href}
                                className="flex items-center gap-2 rounded-md px-2.5 py-2 text-sm text-[#1A1A1A] transition-colors hover:bg-[#FFEBEE] hover:text-[#C62828]"
                              >
                                {"icon" in item && item.icon && (
                                  <item.icon className="h-4 w-4 text-[#9E9E9E]" />
                                )}
                                {item.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )
              })()}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export { catalogSections }