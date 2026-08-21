import { useEffect, useMemo, useState } from 'react'
import { useMenuData } from '@/context/MenuDataContext'
import { useCart } from '@/context/CartContext'
import { useTheme } from '@/context/ThemeContext'
import type { MenuItem, Category, Notice, Portion } from '../../../../shared/types/menu'

const CURRENCY = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const formatPrice = (value: number) => CURRENCY.format(value)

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

function NoticeBar({ notice, onDismiss }: { notice: Notice; onDismiss: () => void }) {
  const isWarn = notice.type === 'warning'
  return (
    <div className={`flex items-start gap-3 px-4 py-3 text-sm ${isWarn ? 'bg-[var(--warn-bg)] text-[var(--warn-ink)]' : 'bg-[var(--info-bg)] text-[var(--info-ink)]'}`}>
      <span className="shrink-0 text-base leading-tight mt-px">{isWarn ? '⚠️' : 'ℹ️'}</span>
      <p className="flex-1 leading-relaxed">{notice.message}</p>
      <button onClick={onDismiss} className="shrink-0 mt-0.5 opacity-40 hover:opacity-70 transition-opacity" aria-label="Dismiss notice"><XIcon /></button>
    </div>
  )
}

function CategoryTabs({ categories, selected, onSelect }: { categories: Category[]; selected: string; onSelect: (id: string) => void }) {
  return (
    <div className="px-4 py-3">
      <div className="frosted-dock flex gap-2 p-2 overflow-x-auto">
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => onSelect(cat.id)}
            className={`category-pill flex items-center gap-2 px-4 py-2.5 rounded-[13px] text-sm font-semibold whitespace-nowrap border ${selected === cat.id ? 'active' : 'bg-panel/50 text-ink-2 border-rim hover:text-ink hover:border-rim-strong'}`}
          >
            <span className="text-[15px] leading-none">{cat.icon}</span>
            <span>{cat.name}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function QuantityControl({ qty, onInc, onDec }: { qty: number; onInc: () => void; onDec: () => void }) {
  if (qty === 0) {
    return (
      <button onClick={onInc} className="action-pill w-11 h-11 flex items-center justify-center rounded-full" aria-label="Add to order">
        <PlusIcon size={18} />
      </button>
    )
  }
  return (
    <div className="quantity-control flex items-center rounded-full" role="group" aria-label="Quantity selector">
      <button onClick={onDec} className="w-10 h-10 flex items-center justify-center rounded-full text-brand" aria-label="Remove one"><MinusIcon /></button>
      <span className="min-w-7 px-1 text-center text-sm font-bold text-ink font-mono leading-none" aria-live="polite">{qty}</span>
      <button onClick={onInc} className="w-10 h-10 flex items-center justify-center rounded-full text-brand" aria-label="Add one more"><PlusIcon size={14} /></button>
    </div>
  )
}

function PortionSwitch({ value, onChange, halfPrice, fullPrice }: { value: Portion; onChange: (value: Portion) => void; halfPrice: number; fullPrice: number }) {
  return (
    <div className="portion-switch" role="group" aria-label="Choose portion">
      {(['half', 'full'] as Portion[]).map(portion => (
        <button
          key={portion}
          type="button"
          onClick={() => onChange(portion)}
          className={`portion-option text-left ${value === portion ? 'active' : ''}`}
        >
          <span className="block text-[10px] uppercase tracking-[0.16em] font-bold">{portion}</span>
          <span className="block mt-0.5 text-[13px] font-semibold font-mono">{formatPrice(portion === 'half' ? halfPrice : fullPrice)}</span>
        </button>
      ))}
    </div>
  )
}

function ItemCard({ item, portion, qty, onPortionChange, onQtyChange }: {
  item: MenuItem
  portion: Portion
  qty: number
  onPortionChange: (portion: Portion) => void
  onQtyChange: (qty: number) => void
}) {
  const selected = qty > 0
  const fullPrice = item.price
  const halfPrice = item.halfPrice ?? fullPrice
  return (
    <article className={`glass-card menu-card rounded-[24px] p-5 ${selected ? 'selected' : ''} ${!item.available ? 'opacity-55' : ''}`}>
      <div className="flex items-start gap-4">
        <div className="brand-mark text-xs mt-0.5">{item.name.slice(0, 1).toUpperCase()}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-[16px] leading-snug text-ink tracking-[-0.01em]">{item.name}</h3>
            {item.popular && item.available && <span className="px-2 py-1 rounded-full bg-brand-soft text-brand text-[10px] font-bold uppercase tracking-wider">Popular</span>}
            {!item.available && <span className="px-2 py-1 rounded-full bg-canvas text-ink-3 border border-rim text-[10px] font-medium uppercase tracking-wider">Unavailable</span>}
          </div>
          <p className="text-sm text-ink-2 mt-1.5 leading-relaxed">{item.description}</p>
          {item.note && <p className="text-xs text-ink-3 mt-1.5 italic leading-snug">{item.note}</p>}

          {item.hasHalfFull ? (
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <PortionSwitch value={portion} onChange={onPortionChange} halfPrice={halfPrice} fullPrice={fullPrice} />
              {item.available && (
                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <span className="text-[11px] uppercase tracking-[0.15em] font-semibold text-ink-3">Qty</span>
                  <QuantityControl qty={qty} onInc={() => onQtyChange(qty + 1)} onDec={() => onQtyChange(qty - 1)} />
                </div>
              )}
            </div>
          ) : (
            <div className="mt-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] font-bold text-ink-3">Price</p>
                <p className="text-[16px] font-bold text-ink font-mono mt-0.5">{formatPrice(fullPrice)}</p>
              </div>
              {item.available && (
                <QuantityControl qty={qty} onInc={() => onQtyChange(qty + 1)} onDec={() => onQtyChange(qty - 1)} />
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  )
}

function StickyTotal({ total, count }: { total: number; count: number }) {
  return (
    <div className="glass-bar sticky-total px-5 py-3.5 z-30" style={{ paddingBottom: 'max(14px, env(safe-area-inset-bottom))' }}>
      {count === 0 ? (
        <div className="flex items-center justify-center gap-2 text-sm text-ink-3">
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-brand-soft text-brand"><PlusIcon size={11} /></span>
          <span>Tap an item to start your order</span>
        </div>
      ) : (
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold text-ink-3 uppercase tracking-[0.17em]">Your order</p>
            <p className="text-xs text-ink-2 mt-0.5">{count} {count === 1 ? 'quantity' : 'quantities'} selected</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold text-ink-3 uppercase tracking-[0.17em]">Estimated total</p>
            <p className="text-2xl font-bold text-ink font-mono tracking-tight">{formatPrice(total)}</p>
          </div>
        </div>
      )}
    </div>
  )
}

function Header() {
  const { theme, toggleTheme } = useTheme()
  return (
    <header className="glass-bar sticky top-0 z-40 px-4 sm:px-5 py-3.5 border-b border-rim rounded-b-[24px]">
      <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="brand-mark">BB</div>
          <div className="min-w-0">
            <h1 className="text-[21px] sm:text-[23px] font-serif font-bold text-ink leading-none tracking-tight">Bougie Bistro</h1>
            <p className="text-[10px] text-ink-3 mt-1 tracking-[0.16em] uppercase">Cafe &amp; Kitchen</p>
          </div>
        </div>
        <button onClick={toggleTheme} className="action-pill w-10 h-10 flex items-center justify-center rounded-full text-brand" aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>{theme === 'light' ? <MoonIcon /> : <SunIcon />}</button>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="mt-8 border-t border-rim px-5 py-8 text-center text-xs text-ink-3">
      <p className="font-semibold text-ink-2">Bougie Bistro</p>
      <p className="mt-1">Made &amp; deployed by Ashutosh Pundhir</p>
      <p className="mt-1">Contact: <a className="text-brand hover:underline" href="mailto:ashutoshpundhir12@gmail.com">ashutoshpundhir12@gmail.com</a> · <a className="text-brand hover:underline" href="tel:7060321872">7060321872</a></p>
    </footer>
  )
}

export default function CustomerMenu() {
  const { categories, menuItems, notices } = useMenuData()
  const { cart, getQuantity, setQuantity } = useCart()
  const sorted = useMemo(() => [...categories].sort((a, b) => a.order - b.order), [categories])
  const [selectedCat, setSelectedCat] = useState('')
  const [dismissed, setDismissed] = useState<string[]>([])
  const [selectedPortion, setSelectedPortion] = useState<Record<string, Portion>>({})

  useEffect(() => {
    if (!selectedCat && sorted.length > 0) setSelectedCat(sorted[0].id)
  }, [selectedCat, sorted])

  const activeNotices = notices.filter(n => n.active && !dismissed.includes(n.id))
  const catItems = menuItems.filter(i => i.categoryId === selectedCat)
  const totalCount = Object.values(cart).reduce((sum, line) => sum + line.qty, 0)
  const totalPrice = Object.values(cart).reduce((sum, line) => {
    const item = menuItems.find(i => i.id === line.itemId)
    if (!item) return sum
    return sum + line.qty * (line.portion === 'half' && item.hasHalfFull && item.halfPrice != null ? item.halfPrice : item.price)
  }, 0)

  return (
    <div className="flex flex-col h-dvh bg-canvas">
      <Header />
      <main className="flex-1 overflow-y-auto overscroll-contain">
        <OfflineBar />
        {activeNotices.map(n => <NoticeBar key={n.id} notice={n} onDismiss={() => setDismissed(d => [...d, n.id])} />)}
        <div className="sticky top-0 z-30 bg-canvas/65 backdrop-blur-lg"><CategoryTabs categories={sorted} selected={selectedCat} onSelect={setSelectedCat} /></div>
        <div className="max-w-3xl mx-auto px-4 pt-2 pb-8 space-y-4">
          {catItems.length === 0 ? (
            <div className="py-20 text-center"><p className="text-4xl mb-4">🍽</p><p className="text-ink-3 text-sm">Nothing in this category yet</p></div>
          ) : catItems.map(item => {
            const portion = item.hasHalfFull ? (selectedPortion[item.id] ?? 'full') : 'full'
            return (
              <ItemCard
                key={item.id}
                item={item}
                portion={portion}
                qty={getQuantity(item.id, portion)}
                onPortionChange={next => setSelectedPortion(prev => ({ ...prev, [item.id]: next }))}
                onQtyChange={qty => setQuantity(item.id, portion, qty)}
              />
            )
          })}
        </div>
        <Footer />
      </main>
      <StickyTotal total={totalPrice} count={totalCount} />
    </div>
  )
}
