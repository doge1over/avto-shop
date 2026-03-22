"use client"

import { useState } from "react"
import Link from "next/link"
import { brands } from "@/data/brands"

const tabs = [
  { key: "all", label: "Все марки" },
  { key: "popular", label: "Популярные" },
]

const popularSlugs = new Set([
  "toyota", "hyundai", "kia", "vw", "bmw", "mercedes", "audi",
  "ford", "renault", "nissan", "mazda", "mitsubishi", "skoda",
  "opel", "honda", "chevrolet", "subaru", "lexus", "chery",
])

export function BrandsCatalog() {
  const [activeTab, setActiveTab] = useState("all")

  const filtered =
    activeTab === "popular"
      ? brands.filter((b) => popularSlugs.has(b.slug))
      : brands

  // Группировка по первой букве
  const grouped = filtered.reduce<Record<string, typeof filtered>>((acc, brand) => {
    const letter = brand.name[0].toUpperCase()
    if (!acc[letter]) acc[letter] = []
    acc[letter].push(brand)
    return acc
  }, {})

  const letters = Object.keys(grouped).sort()

  return (
    <section className="border-b border-[#F0F0F0]">
      <div className="mx-auto max-w-7xl px-4 py-6 lg:py-8">
        <h2 className="mb-4 text-[22px] font-bold text-[#1A1A1A] lg:text-[26px]">
          Каталоги марок
        </h2>

        {/* Табы */}
        <div className="mb-5 flex gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`rounded-md px-4 py-2 text-sm font-semibold transition-colors ${
                activeTab === tab.key
                  ? "bg-[#C62828] text-white"
                  : "bg-[#F5F5F5] text-[#1A1A1A] hover:bg-[#EEEEEE]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Сетка марок по алфавиту */}
        <div className="columns-2 gap-x-6 sm:columns-3 md:columns-4 lg:columns-5">
          {letters.map((letter) => (
            <div key={letter} className="mb-4 break-inside-avoid">
              <p className="mb-1.5 text-lg font-bold text-[#C62828]">{letter}</p>
              <ul className="space-y-0.5">
                {grouped[letter].map((brand) => (
                  <li key={brand.slug}>
                    <Link
                      href={`/catalog/brand/${brand.slug}`}
                      className="inline-flex items-center gap-1.5 text-[15px] text-[#1A1A1A] transition-colors hover:text-[#C62828]"
                    >
                      {brand.name}
                      <span className="text-xs text-[#9E9E9E]">({brand.models.length})</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}