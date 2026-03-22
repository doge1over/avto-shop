"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"

interface Option {
  id: string
  name?: string
  slug?: string
  year?: number
}

interface VehicleSelectorProps {
  onSelect: (modificationId: string) => void
}

export function VehicleSelector({ onSelect }: VehicleSelectorProps) {
  const [makes, setMakes] = useState<Option[]>([])
  const [models, setModels] = useState<Option[]>([])
  const [years, setYears] = useState<Option[]>([])
  const [modifications, setModifications] = useState<Option[]>([])

  const [selectedMake, setSelectedMake] = useState("")
  const [selectedModel, setSelectedModel] = useState("")
  const [selectedYear, setSelectedYear] = useState("")
  const [selectedMod, setSelectedMod] = useState("")

  useEffect(() => {
    fetch("/api/vehicles?step=makes")
      .then((r) => r.json())
      .then((d) => { if (d.success) setMakes(d.data) })
  }, [])

  useEffect(() => {
    if (!selectedMake) { setModels([]); return }
    setSelectedModel("")
    setSelectedYear("")
    setSelectedMod("")
    fetch(`/api/vehicles?step=models&makeId=${selectedMake}`)
      .then((r) => r.json())
      .then((d) => { if (d.success) setModels(d.data) })
  }, [selectedMake])

  useEffect(() => {
    if (!selectedModel) { setYears([]); return }
    setSelectedYear("")
    setSelectedMod("")
    fetch(`/api/vehicles?step=years&modelId=${selectedModel}`)
      .then((r) => r.json())
      .then((d) => { if (d.success) setYears(d.data) })
  }, [selectedModel])

  useEffect(() => {
    if (!selectedYear) { setModifications([]); return }
    setSelectedMod("")
    fetch(`/api/vehicles?step=modifications&yearId=${selectedYear}`)
      .then((r) => r.json())
      .then((d) => { if (d.success) setModifications(d.data) })
  }, [selectedYear])

  function handleSubmit() {
    if (selectedMod) onSelect(selectedMod)
  }

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <select
          className="rounded-md border px-3 py-2 text-sm"
          value={selectedMake}
          onChange={(e) => setSelectedMake(e.target.value)}
        >
          <option value="">Марка</option>
          {makes.map((m) => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>

        <select
          className="rounded-md border px-3 py-2 text-sm"
          value={selectedModel}
          onChange={(e) => setSelectedModel(e.target.value)}
          disabled={!selectedMake}
        >
          <option value="">Модель</option>
          {models.map((m) => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>

        <select
          className="rounded-md border px-3 py-2 text-sm"
          value={selectedYear}
          onChange={(e) => setSelectedYear(e.target.value)}
          disabled={!selectedModel}
        >
          <option value="">Год</option>
          {years.map((y) => (
            <option key={y.id} value={y.id}>{y.year}</option>
          ))}
        </select>

        <select
          className="rounded-md border px-3 py-2 text-sm"
          value={selectedMod}
          onChange={(e) => setSelectedMod(e.target.value)}
          disabled={!selectedYear}
        >
          <option value="">Модификация</option>
          {modifications.map((m) => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>
      </div>

      <Button onClick={handleSubmit} disabled={!selectedMod}>
        Подобрать запчасти
      </Button>
    </div>
  )
}
