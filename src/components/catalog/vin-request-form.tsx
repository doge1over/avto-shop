"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Send, Check } from "lucide-react"

export function VinRequestForm() {
  const [noVin, setNoVin] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState({
    vin: "",
    contactType: "phone",
    contact: "",
    description: "",
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    // В реальном приложении — отправка на API
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <section className="border-y border-[#F0F0F0] bg-[#F5F5F5] py-10 lg:py-14">
        <div className="mx-auto max-w-2xl px-4 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#E8F5E9]">
            <Check className="h-8 w-8 text-[#2E7D32]" />
          </div>
          <h2 className="mb-2 text-xl font-bold text-[#1A1A1A]">Заявка отправлена!</h2>
          <p className="text-[15px] text-[#5C5C5C]">
            Менеджер свяжется с вами в ближайшее время для подбора запчастей.
          </p>
        </div>
      </section>
    )
  }

  return (
    <section className="border-y border-[#F0F0F0] bg-[#F5F5F5] py-10 lg:py-14">
      <div className="mx-auto max-w-2xl px-4">
        <div className="rounded-lg border border-[#E0E0E0] bg-white p-6 sm:p-8">
          <div className="mb-5 flex items-start justify-between">
            <div>
              <h2 className="text-[22px] font-bold text-[#1A1A1A]">Найти запчасть?</h2>
              <p className="mt-1 text-[13px] text-[#9E9E9E]">
                Отправьте VIN-номер и описание — менеджер подберёт нужные детали
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* VIN */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <Label htmlFor="vin" className="text-sm font-medium text-[#1A1A1A]">
                  VIN-номер
                </Label>
                <label className="flex cursor-pointer items-center gap-1.5 text-xs text-[#9E9E9E]">
                  <input
                    type="checkbox"
                    checked={noVin}
                    onChange={(e) => setNoVin(e.target.checked)}
                    className="rounded border-[#E0E0E0]"
                  />
                  Не знаю VIN
                </label>
              </div>
              <Input
                id="vin"
                value={form.vin}
                onChange={(e) => setForm({ ...form, vin: e.target.value.toUpperCase() })}
                placeholder="Например: JTDKN3DU5A0123456"
                disabled={noVin}
                maxLength={17}
                className="font-mono uppercase"
              />
            </div>

            {/* Контакт */}
            <div>
              <Label className="mb-1.5 block text-sm font-medium text-[#1A1A1A]">
                Как с вами связаться? *
              </Label>
              <div className="flex gap-2">
                <select
                  value={form.contactType}
                  onChange={(e) => setForm({ ...form, contactType: e.target.value })}
                  className="h-9 rounded-lg border border-[#E0E0E0] bg-white px-3 text-sm outline-none focus:border-[#C62828]"
                >
                  <option value="phone">Телефон</option>
                  <option value="email">Email</option>
                  <option value="telegram">Telegram</option>
                </select>
                <Input
                  value={form.contact}
                  onChange={(e) => setForm({ ...form, contact: e.target.value })}
                  placeholder={
                    form.contactType === "phone"
                      ? "+7 (999) 123-45-67"
                      : form.contactType === "email"
                        ? "email@example.com"
                        : "@username"
                  }
                  className="flex-1"
                  required
                />
              </div>
            </div>

            {/* Описание */}
            <div>
              <Label htmlFor="description" className="mb-1.5 block text-sm font-medium text-[#1A1A1A]">
                Какие детали нужны?
              </Label>
              <textarea
                id="description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Опишите, какие запчасти вам нужны. Например: передние тормозные колодки, масляный фильтр..."
                rows={3}
                className="w-full rounded-lg border border-[#E0E0E0] bg-white px-3 py-2 text-sm outline-none placeholder:text-[#9E9E9E] focus:border-[#C62828]"
              />
            </div>

            <Button type="submit" size="lg" className="w-full gap-2 text-[15px] font-semibold">
              <Send className="h-4 w-4" />
              Отправить менеджеру
            </Button>
          </form>
        </div>
      </div>
    </section>
  )
}