"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { Search, ArrowRight } from "lucide-react"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"

interface SearchHit {
  id: string
  name: string
  slug: string
  oemNumber: string
  brand: string
}

export function SearchBar() {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SearchHit[]>([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const wrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (query.length < 2) {
      setResults([])
      setOpen(false)
      return
    }

    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}&limit=6`)
        const data = await res.json()
        if (data.success) {
          setResults(data.data.items)
          setOpen(true)
        }
      } catch {
        // Игнорируем
      }
      setLoading(false)
    }, 300)

    return () => clearTimeout(timer)
  }, [query])

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (query.trim()) {
      setOpen(false)
      router.push(`/search?q=${encodeURIComponent(query.trim())}`)
    }
  }

  return (
    <div ref={wrapperRef} className="relative w-full max-w-xl">
      <form onSubmit={handleSubmit}>
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Номер детали, название или бренд..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-10 rounded-xl border-gray-200 bg-gray-50 pl-10 pr-4 text-sm transition-colors focus:bg-white"
          />
        </div>
      </form>

      {open && results.length > 0 && (
        <div className="absolute top-full z-50 mt-2 w-full rounded-xl border bg-white shadow-xl shadow-black/10 overflow-hidden">
          {results.map((hit) => (
            <Link
              key={hit.id}
              href={`/catalog/${hit.slug}`}
              className="flex items-center justify-between px-4 py-3 transition-colors hover:bg-gray-50"
              onClick={() => { setOpen(false); setQuery("") }}
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{hit.name}</p>
                <p className="font-mono text-xs text-muted-foreground">{hit.oemNumber}</p>
              </div>
              {hit.brand && (
                <Badge variant="secondary" className="ml-3 shrink-0 text-xs">{hit.brand}</Badge>
              )}
            </Link>
          ))}
          <Link
            href={`/search?q=${encodeURIComponent(query)}`}
            className="flex items-center justify-center gap-2 border-t bg-gray-50/50 px-4 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-gray-100"
            onClick={() => setOpen(false)}
          >
            Все результаты <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {open && loading && results.length === 0 && (
        <div className="absolute top-full z-50 mt-2 w-full rounded-xl border bg-white p-4 text-center text-sm text-muted-foreground shadow-xl shadow-black/10">
          Поиск...
        </div>
      )}
    </div>
  )
}
