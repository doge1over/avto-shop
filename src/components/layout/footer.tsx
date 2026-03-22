import Link from "next/link"

export function Footer() {
  return (
    <footer className="border-t bg-gray-950 text-gray-400">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <span className="text-sm font-black text-white">A</span>
              </div>
              <div>
                <span className="font-bold text-white">Автокейс</span>
                <span className="ml-1 text-xs text-gray-500">запчасти</span>
              </div>
            </div>
            <p className="text-sm leading-relaxed">
              Интернет-магазин автозапчастей с подбором по автомобилю и доставкой по всей России.
            </p>
          </div>
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Покупателям</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/catalog" className="transition-colors hover:text-white">Каталог</Link></li>
              <li><Link href="/search" className="transition-colors hover:text-white">Поиск</Link></li>
              <li><Link href="/cart" className="transition-colors hover:text-white">Корзина</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Аккаунт</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/profile" className="transition-colors hover:text-white">Профиль</Link></li>
              <li><Link href="/orders" className="transition-colors hover:text-white">Мои заказы</Link></li>
              <li><Link href="/garage" className="transition-colors hover:text-white">Мой гараж</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Контакты</h3>
            <ul className="space-y-2.5 text-sm">
              <li className="font-medium text-white">+7 (800) 123-45-67</li>
              <li>info@autocase.ru</li>
              <li>Пн-Пт: 9:00 — 20:00</li>
              <li>Сб-Вс: 10:00 — 18:00</li>
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-gray-800 pt-6 text-center text-sm">
          &copy; {new Date().getFullYear()} Автокейс. Все права защищены.
        </div>
      </div>
    </footer>
  )
}
