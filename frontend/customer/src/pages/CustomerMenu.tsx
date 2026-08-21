import { useState, useEffect } from 'react'
import { useMenuData } from '@/context/MenuDataContext'
import { useCart } from '@/context/CartContext'
import { useTheme } from '@/context/ThemeContext'
import type { MenuItem, Category, Notice } from '../../../../shared/types/menu'

/* ─── Icons ────────────────────────────────────────────────── */
const SunIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <circle cx="8" cy="8" r="3.25" stroke="currentColor" strokeWidth="1.5"/>
    <path d="M8 1.5V3M8 13v1.5M14.5 8H13M3 8H1.5M12.36 3.64l-1.06 1.06M4.7 11.3l-1.06 1.06M12.36 12.36l-1.06-1.06M4.7 4.7L3.64 3.64" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
)
const MoonIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M13.5 9.5A6 6 0 016.5 2.5a6 6 0 107 7z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)
const PlusIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
)
const MinusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path d="M3 7h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
)
const XIcon = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
)
const WifiOffIcon = () => (
  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
    <path d="M1 1l13 13M10.5 6.5a5 5 0 00-6 0M7.5 9.5a1 1 0 110 2 1 1 0 010-2zM13.5 3.5A9 9 0 006 2" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round"/>
  </svg>
)

/* ─── Offline Bar ─────────────────────────────────────────── */
function OfflineBar() {
  const [online, setOnline] = useState(navigator.onLine)
  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off) }
  }, [])
  if (online) return null
  return (
    <div className="flex items-center gap-2.5 px-4 py-2.5 text-sm bg-[var(--warn-bg)] text-[var(--warn-ink)]">
      <span className="shrink-0 text-[var(--warn-ink)]"><WifiOffIcon /></span>
      <span>You&apos;re offline — menu may not reflect recent changes.</span>
    </div>
  )
}

/* ─── Notice Bar ──────────────────────────────────────────── */
function NoticeBar({ notice, onDismiss }: { notice: Notice; onDismiss: () => void }) {
  const isWarn = notice.type === 'warning'
  return (
    <div className={`flex items-start gap-3 px-4 py-3 text-sm ${
      isWarn ? 'bg-[var(--warn-bg)] text-[var(--warn-ink)]' : 'bg-[var(--info-bg)] text-[var(--info-ink)]'
    }`}>
      <span className="shrink-0 text-base leading-tight mt-px">{isWarn ? '⚠️' : 'ℹ️'}</span>
      <p className="flex-1 leading-relaxed">{notice.message}</p>
      <button
        onClick={onDismiss}
        className="shrink-0 mt-0.5 opacity-40 hover:opacity-70 transition-opacity"
        aria-label="Dismiss notice"
      >
        <XIcon />
      </button>
    </div>
  )
}

/* ─── Category Tabs ───────────────────────────────────────── */
function CategoryTabs({ categories, selected, onSelect }: {
  categories: Category[]
  selected: string
  onSelect: (id: string) => void
}) {
  return (
    <div className="flex gap-2 px-4 py-3 overflow-x-auto border-b border-rim bg-canvas">
      {categories.map(cat => (
        <button
          key={cat.id}
          onClick={() => onSelect(cat.id)}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 ${
            selected === cat.id
              ? 'bg-brand text-white shadow-sm'
              : 'bg-panel text-ink-2 border border-rim hover:border-brand hover:text-brand'
          }`}
        >
          <span className="text-[15px] leading-none">{cat.icon}</span>
          <span>{cat.name}</span>
        </button>
      ))}
    </div>
  )
}

/* ─── Quantity Control ────────────────────────────────────── */
function QuantityControl({ qty, onInc, onDec }: { qty: number; onInc: () => void; onDec: () => void }) {
  if (qty === 0) {
    return (
      <button
        onClick={onInc}
        className="w-10 h-10 flex items-center justify-center rounded-full border-2 border-rim text-ink-3 hover:border-brand hover:text-brand transition-all duration-200 active:scale-90"
        aria-label="Add to order"
      >
        <PlusIcon />
      </button>
    )
  }
  return (
    <div
      className="flex items-center rounded-full bg-brand-soft"
      role="group"
      aria-label="Quantity selector"
    >
      <button
        onClick={onDec}
        className="w-10 h-10 flex items-center justify-center rounded-full text-brand transition-transform duration-100 active:scale-90"
        aria-label="Remove one"
      >
        <MinusIcon />
      </button>
      <span
        className="w-6 text-center text-sm font-bold text-brand font-mono leading-none"
        aria-live="polite"
        aria-atomic="true"
      >
        {qty}
      </span>
      <button
        onClick={onInc}
        className="w-10 h-10 flex items-center justify-center rounded-full text-brand transition-transform duration-100 active:scale-90"
        aria-label="Add one more"
      >
        <PlusIcon size={14} />
      </button>
    </div>
  )
}

/* ─── Item Card ───────────────────────────────────────────── */
function ItemCard({ item, qty, onQtyChange }: {
  item: MenuItem
  qty: number
  onQtyChange: (n: number) => void
}) {
  const selected = qty > 0
  return (
    <div className={`bg-panel rounded-2xl border p-4 transition-all duration-200 ${
      !item.available
        ? 'opacity-50 border-rim'
        : selected
          ? 'border-brand/40 shadow-[0_1px_8px_0_color-mix(in_oklch,var(--brand)_12%,transparent)]'
          : 'border-rim'
    }`}>
      <div className="flex items-start gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-[15px] leading-snug text-ink">{item.name}</h3>
            {item.popular && item.available && (
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-brand-soft text-brand">
                Popular
              </span>
            )}
            {!item.available && (
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-canvas text-ink-3 border border-rim">
                Unavailable
              </span>
            )}
          </div>
          <p className="text-sm text-ink-2 mt-1 leading-relaxed">{item.description}</p>
          {item.note && (
            <p className="text-xs text-ink-3 mt-1.5 italic leading-snug">{item.note}</p>
          )}
          <p className="text-[15px] font-semibold text-ink font-mono mt-2.5 tracking-tight">
            ${item.price.toFixed(2)}
          </p>
        </div>
        {item.available && (
          <div className="shrink-0 mt-0.5">
            <QuantityControl
              qty={qty}
              onInc={() => onQtyChange(qty + 1)}
              onDec={() => onQtyChange(qty - 1)}
            />
          </div>
        )}
      </div>
    </div>
  )
}

/* ─── Sticky Total ────────────────────────────────────────── */
function StickyTotal({ total, count }: { total: number; count: number }) {
  return (
    <div className="border-t border-rim bg-panel px-6 py-4" style={{ paddingBottom: 'max(16px, env(safe-area-inset-bottom))' }}>
      {count === 0 ? (
        <div className="flex items-center justify-center gap-2 text-sm text-ink-3">
          <span>Tap</span>
          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full border border-rim text-ink-3">
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M5 2v6M2 5h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
          </span>
          <span>next to any item to start your order</span>
        </div>
      ) : (
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[11px] font-semibold text-ink-3 uppercase tracking-widest mb-1">
              {count} {count === 1 ? 'item' : 'items'} selected
            </p>
            <p className="text-[2rem] font-bold text-ink font-mono leading-none tracking-tight">
              ${total.toFixed(2)}
            </p>
          </div>
          <div className="text-right pb-0.5">
            <p className="text-xs text-ink-3 leading-relaxed">Estimated total<br />Place order at counter</p>
          </div>
        </div>
      )}
    </div>
  )
}

/* ─── Header ──────────────────────────────────────────────── */
function Header() {
  const { theme, toggleTheme } = useTheme()
  return (
    <header className="flex items-center justify-between px-5 py-4 border-b border-rim bg-panel">
      <div>
        <h1 className="text-[22px] font-serif font-bold text-ink leading-none tracking-tight">Paloma</h1>
        <p className="text-[11px] text-ink-3 mt-0.5 tracking-wide uppercase">Specialty Coffee &amp; Kitchen</p>
      </div>
      <button
        onClick={toggleTheme}
        className="w-10 h-10 flex items-center justify-center rounded-full border border-rim bg-canvas text-ink-2 hover:text-ink hover:bg-panel transition-all duration-200"
        aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      >
        {theme === 'light' ? <MoonIcon /> : <SunIcon />}
      </button>
    </header>
  )
}

/* ─── Customer Menu ───────────────────────────────────────── */
export default function CustomerMenu() {
  const { categories, menuItems, notices } = useMenuData()
  const { cart, setQuantity } = useCart()
  const sorted = [...categories].sort((a, b) => a.order - b.order)
  const [selectedCat, setSelectedCat] = useState(sorted[0]?.id ?? '')
  const [dismissed, setDismissed] = useState<string[]>([])

  useEffect(() => {
  if (!selectedCat && sorted.length > 0) {
    setSelectedCat(sorted[0].id)
  }
}, [selectedCat, sorted])

  const activeNotices = notices.filter(n => n.active && !dismissed.includes(n.id))
  const catItems = menuItems.filter(i => i.categoryId === selectedCat)
  const totalCount = Object.values(cart).reduce((a, b) => a + b, 0)
  const totalPrice = menuItems.reduce((sum, item) => sum + (cart[item.id] ?? 0) * item.price, 0)

  return (
    <div className="flex flex-col h-dvh bg-canvas">
      <Header />

      <main className="flex-1 overflow-y-auto overscroll-contain">
        <OfflineBar />
        {activeNotices.map(n => (
          <NoticeBar
            key={n.id}
            notice={n}
            onDismiss={() => setDismissed(d => [...d, n.id])}
          />
        ))}

        <div className="sticky top-0 z-10">
          <CategoryTabs
            categories={sorted}
            selected={selectedCat}
            onSelect={setSelectedCat}
          />
        </div>

        <div className="px-4 pt-3 pb-8 space-y-3">
          {catItems.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-4xl mb-4">🍽</p>
              <p className="text-ink-3 text-sm">Nothing in this category yet</p>
            </div>
          ) : (
            catItems.map(item => (
              <ItemCard
                key={item.id}
                item={item}
                qty={cart[item.id] ?? 0}
                onQtyChange={qty => setQuantity(item.id, qty)}
              />
            ))
          )}
        </div>
      </main>

      <StickyTotal total={totalPrice} count={totalCount} />
    </div>
  )
}
