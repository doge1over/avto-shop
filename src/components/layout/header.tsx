"use client"

import Link from "next/link"
import { useSession } from "next-auth/react"
import { User, Menu, X, Phone, Mail, Search, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CartBadge } from "@/components/layout/cart-badge"
import { useState } from "react"
import { useRouter } from "next/navigation"

export function Header() {
  const { data: session } = useSession()
  const router = useRouter()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<Array<{ id: string; name: string; slug: string; oemNumber: string; brand: string }>>([])
  const [searchOpen, setSearchOpen] = useState(false)

  function handleSearch(value: string) {
    setSearchQuery(value)
    if (value.length < 2) {
      setSearchResults([])
      setSearchOpen(false)
      return
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(value)}&limit=5`)
        const data = await res.json()
        if (data.success) {
          setSearchResults(data.data.items)
          setSearchOpen(true)
        }
      } catch { /* ignore */ }
    }, 300)
    return () => clearTimeout(timer)
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (searchQuery.trim()) {
      setSearchOpen(false)
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  return (
    <header className="sticky top-0 z-50">
      {/* 1-й уровень — тонкая полоса */}
      <div className="hidden bg-[#2B2B2B] text-white md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 text-xs">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-gray-300">
              <Mail className="h-3 w-3" /> info@autocase.ru
            </span>
            <span className="flex items-center gap-1.5 text-gray-300">
              <Phone className="h-3 w-3" /> +7 (800) 123-45-67
            </span>
          </div>
          <div className="flex items-center gap-3">
            {session ? (
              <Link href="/profile" className="text-gray-300 transition-colors hover:text-white">
                {session.user.name ?? "Профиль"}
              </Link>
            ) : (
              <>
                <Link href="/login" className="text-gray-300 transition-colors hover:text-white">Войти</Link>
                <span className="text-gray-600">|</span>
                <Link href="/register" className="text-gray-300 transition-colors hover:text-white">Регистрация</Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 2-й уровень — основной */}
      <div className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 lg:gap-6">
          {/* Лого */}
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#C62828]">
              <span className="text-xl font-black text-white">A</span>
            </div>
            <div className="hidden sm:block leading-tight">
              <span className="text-lg font-bold tracking-tight text-[#1A1A1A]">Автокейс</span>
              <span className="block text-[11px] font-medium uppercase tracking-widest text-[#9E9E9E]">запчасти</span>
            </div>
          </Link>

          {/* Поиск */}
          <div className="relative hidden flex-1 md:block">
            <form onSubmit={handleSearchSubmit} className="flex">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9E9E9E]" />
                <input
                  type="text"
                  placeholder="Введите артикул, VIN-номер или наименование"
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="h-[42px] w-full rounded-l-lg border border-[#E0E0E0] bg-[#F5F5F5] pl-10 pr-4 text-sm text-[#1A1A1A] outline-none transition-colors placeholder:text-[#9E9E9E] focus:border-[#C62828] focus:bg-white"
                />
              </div>
              <button
                type="submit"
                className="h-[42px] rounded-r-lg bg-[#C62828] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#D32F2F]"
              >
                Найти
              </button>
            </form>
            {/* Autocomplete dropdown */}
            {searchOpen && searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 z-50 mt-1 rounded-lg border border-[#E0E0E0] bg-white shadow-[0_4px_16px_rgba(0,0,0,0.16)]">
                {searchResults.map((hit) => (
                  <Link
                    key={hit.id}
                    href={`/catalog/${hit.slug}`}
                    className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-[#F5F5F5]"
                    onClick={() => { setSearchOpen(false); setSearchQuery("") }}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-medium text-[#1A1A1A]">{hit.name}</p>
                      <p className="font-mono text-xs text-[#9E9E9E]">{hit.oemNumber}</p>
                    </div>
                    {hit.brand && (
                      <span className="shrink-0 text-xs font-medium text-[#5C5C5C]">{hit.brand}</span>
                    )}
                  </Link>
                ))}
                <Link
                  href={`/search?q=${encodeURIComponent(searchQuery)}`}
                  className="block border-t border-[#F0F0F0] px-4 py-2 text-center text-sm font-medium text-[#C62828] transition-colors hover:bg-[#FFEBEE]"
                  onClick={() => setSearchOpen(false)}
                >
                  Все результаты
                </Link>
              </div>
            )}
          </div>

          {/* Телефон */}
          <div className="hidden items-center gap-2 lg:flex">
            <Phone className="h-4 w-4 text-[#C62828]" />
            <div className="leading-tight">
              <p className="text-sm font-bold text-[#1A1A1A]">+7 (800) 123-45-67</p>
              <p className="text-[11px] text-[#9E9E9E]">Пн-Пт: 9:00 — 20:00</p>
            </div>
          </div>

          {/* Корзина */}
          <CartBadge />

          {/* Мобильное меню */}
          <button
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Мобильный поиск */}
        <div className="px-4 pb-3 md:hidden">
          <form onSubmit={handleSearchSubmit} className="flex">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9E9E9E]" />
              <input
                type="text"
                placeholder="Артикул, VIN или название..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="h-10 w-full rounded-l-lg border border-[#E0E0E0] bg-[#F5F5F5] pl-9 pr-3 text-sm outline-none focus:border-[#C62828] focus:bg-white"
              />
            </div>
            <button type="submit" className="h-10 rounded-r-lg bg-[#C62828] px-4 text-sm font-semibold text-white">
              Найти
            </button>
          </form>
        </div>
      </div>

      {/* 3-й уровень — навигация */}
      <div className="hidden bg-[#C62828] md:block">
        <div className="mx-auto flex max-w-7xl items-center gap-1 px-4">
          <Link href="/catalog" className="flex items-center gap-1.5 rounded px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/15">
            <Menu className="h-4 w-4" />
            Каталоги
            <ChevronDown className="h-3 w-3" />
          </Link>
          <Link href="/catalog" className="rounded px-4 py-2.5 text-sm font-medium text-white/90 transition-colors hover:bg-white/15 hover:text-white">
            Оплата
          </Link>
          <Link href="/catalog" className="rounded px-4 py-2.5 text-sm font-medium text-white/90 transition-colors hover:bg-white/15 hover:text-white">
            Доставка
          </Link>
          <Link href="/catalog" className="rounded px-4 py-2.5 text-sm font-medium text-white/90 transition-colors hover:bg-white/15 hover:text-white">
            Контакты
          </Link>
          {session?.user.role === "ADMIN" && (
            <Link href="/admin/dashboard" className="ml-auto rounded px-4 py-2.5 text-sm font-medium text-white/90 transition-colors hover:bg-white/15 hover:text-white">
              Админ-панель
            </Link>
          )}
        </div>
      </div>

      {/* Мобильное меню */}
      {mobileMenuOpen && (
        <div className="border-b bg-white md:hidden">
          <nav className="mx-auto max-w-7xl space-y-1 px-4 py-3">
            <Link href="/catalog" onClick={() => setMobileMenuOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-[#F5F5F5]">Каталоги</Link>
            <Link href="/catalog" onClick={() => setMobileMenuOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-[#F5F5F5]">Оплата</Link>
            <Link href="/catalog" onClick={() => setMobileMenuOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-[#F5F5F5]">Доставка</Link>
            <Link href="/catalog" onClick={() => setMobileMenuOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-[#F5F5F5]">Контакты</Link>
            <div className="border-t pt-2">
              {session ? (
                <Link href="/profile" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-[#F5F5F5]">
                  <User className="h-4 w-4" /> Профиль
                </Link>
              ) : (
                <>
                  <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-[#F5F5F5]">Войти</Link>
                  <Link href="/register" onClick={() => setMobileMenuOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-[#F5F5F5]">Регистрация</Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
