import { useEffect, useState, type ReactNode, type FormEvent } from 'react'
import { useAdminAuth } from '@/context/AdminAuthContext'
import { useAdminData } from '@/context/AdminDataContext'
import { useTheme } from '@/context/ThemeContext'
import type { MenuItem, Category, Notice } from '../../../../shared/types/menu'

/** URL of the public customer menu app — set at build time, not baked in. */
const CUSTOMER_APP_URL = import.meta.env.VITE_CUSTOMER_APP_URL || 'http://localhost:5173'
const CURRENCY = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const formatPrice = (value: number) => CURRENCY.format(value)

/* ─── Shared UI primitives ─────────────────────────────────── */

const inputCls = 'w-full px-4 py-2.5 rounded-xl border border-rim bg-canvas text-ink text-sm outline-none focus:border-brand transition-colors placeholder:text-ink-3'
const labelCls = 'block text-[11px] font-semibold text-ink-2 uppercase tracking-widest mb-1.5'

function FormField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-0">
      <label className={labelCls}>{label}</label>
      {children}
    </div>
  )
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none ${checked ? 'bg-brand' : 'bg-rim'}`}
    >
      <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
    </button>
  )
}

function Modal({ title, onClose, children, footer }: {
  title: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
}) {
  return (
    <div className="modal-root fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
      <div
        className="modal-scrim absolute inset-0"
        onClick={onClose}
      />
      <div className="modal-surface relative w-full sm:max-w-lg sm:rounded-3xl rounded-t-3xl max-h-[92dvh] flex flex-col overflow-hidden">
        <div className="modal-header flex items-center justify-between px-6 py-4 shrink-0">
          <h3 className="font-semibold text-ink">{title}</h3>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full text-ink-2 hover:bg-brand-soft hover:text-ink transition-colors"
            aria-label="Close"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
          </button>
        </div>
        <div className="modal-body overflow-y-auto flex-1 px-6 py-5 space-y-4">
          {children}
        </div>
        {footer && (
          <div className="modal-footer px-6 py-4 shrink-0 flex gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}

function StatCard({ label, value, sub, accent, onClick }: { label: string; value: number | string; sub?: string; accent?: 'success' | 'danger' | 'brand'; onClick?: () => void }) {
  const color = accent === 'success' ? 'text-success' : accent === 'danger' ? 'text-danger' : accent === 'brand' ? 'text-brand' : 'text-ink'
  return (
    <button type={onClick ? 'button' : undefined} onClick={onClick} className={`glass-card stat-card w-full text-left rounded-2xl p-5 ${onClick ? 'cursor-pointer' : ''}`}>
      <p className={`text-3xl font-bold font-mono ${color}`}>{value}</p>
      <p className="text-sm font-medium text-ink mt-1">{label}</p>
      {sub && <p className="text-xs text-ink-3 mt-0.5">{sub}</p>}
    </button>
  )
}

/* ─── Admin Login ──────────────────────────────────────────── */
function AdminLogin({ onLogin }: { onLogin: (email: string, password: string) => Promise<boolean> }) {
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const { theme, toggleTheme } = useTheme()

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const ok = await onLogin(email, pw)
    if (!ok) { setError(true); setPw('') }
    setLoading(false)
  }

  return (
    <div className="min-h-dvh bg-canvas flex flex-col items-center justify-center px-4">
      <div className="absolute top-4 right-4">
        <button
          onClick={toggleTheme}
          className="w-10 h-10 flex items-center justify-center rounded-full border border-rim bg-panel text-ink-2 hover:text-ink transition-colors"
          aria-label="Toggle theme"
        >
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
      </div>

      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-serif font-bold text-ink tracking-tight">Bougie Bistro</h1>
          <p className="text-sm text-ink-3 mt-2 uppercase tracking-widest text-[11px]">Staff Portal</p>
        </div>

        <form onSubmit={handleSubmit} className="glass-card rounded-3xl border border-rim p-7 space-y-5 shadow-[0_20px_60px_-35px_color-mix(in_oklch,var(--brand)_35%,transparent)]">
          <FormField label="Email">
            <input
              type="email"
              value={email}
              onChange={e => { setEmail(e.target.value); setError(false) }}
              className={inputCls}
              placeholder="you@yourcafe.com"
              autoComplete="username"
              autoFocus
            />
          </FormField>
          <FormField label="Password">
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={pw}
                onChange={e => { setPw(e.target.value); setError(false) }}
                className={`${inputCls} pr-12 ${error ? 'border-danger focus:border-danger' : ''}`}
                placeholder="Enter password"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(v => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full text-ink-3 hover:text-ink hover:bg-canvas transition-colors"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d='M1.5 8s2.3-4 6.5-4 6.5 4 6.5 4-2.3 4-6.5 4-6.5-4-6.5-4Z' stroke='currentColor' strokeWidth='1.25'/><circle cx='8' cy='8' r='1.75' stroke='currentColor' strokeWidth='1.25'/></svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d='m2 2 12 12M6.35 6.35A2.25 2.25 0 0 0 8 10.25c.47 0 .91-.14 1.27-.39M4.55 4.55C2.65 5.78 1.5 8 1.5 8s2.3 4 6.5 4c1.08 0 2.03-.24 2.85-.6M11.45 11.45C13.35 10.22 14.5 8 14.5 8s-2.3-4-6.5-4c-.73 0-1.42.1-2.05.3' stroke='currentColor' strokeWidth='1.25' strokeLinecap='round' strokeLinejoin='round'/></svg>
                )}
              </button>
            </div>
            {error && (
              <p className="text-xs text-danger mt-2 flex items-center gap-1.5">
                <span>⚠</span> Incorrect email or password.
              </p>
            )}
          </FormField>

          <button
            type="submit"
            disabled={loading || !email || !pw}
            className="w-full py-3 rounded-xl bg-brand text-white text-sm font-semibold hover:opacity-90 transition-all duration-150 active:scale-[0.98] disabled:opacity-40"
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 text-center space-y-2">
          <a href={CUSTOMER_APP_URL} className="text-xs text-ink-3 hover:text-ink-2 transition-colors">← Back to menu</a>
          <p className="text-[11px] text-ink-3 leading-relaxed">Made &amp; deployed by Ashutosh Pundhir · <a className="text-brand hover:underline" href="mailto:ashutoshpundhir12@gmail.com">ashutoshpundhir12@gmail.com</a> · <a className="text-brand hover:underline" href="tel:7060321872">7060321872</a></p>
        </div>
      </div>
    </div>
  )
}

/* ─── Item Modal ───────────────────────────────────────────── */
type ItemForm = {
  name: string; categoryId: string; description: string
  price: string; halfPrice: string; hasHalfFull: boolean; note: string; available: boolean; popular: boolean
}

function ItemModal({ item, categories, onSave, onClose }: {
  item: MenuItem | null
  categories: Category[]
  onSave: (item: MenuItem) => void
  onClose: () => void
}) {
  const [form, setForm] = useState<ItemForm>({
    name:        item?.name        ?? '',
    categoryId:  item?.categoryId  ?? (categories[0]?.id ?? ''),
    description: item?.description ?? '',
    price:       item ? String(item.price) : '',
    halfPrice:   item?.halfPrice != null ? String(item.halfPrice) : '',
    hasHalfFull: item?.hasHalfFull ?? false,
    note:        item?.note        ?? '',
    available:   item?.available   ?? true,
    popular:     item?.popular     ?? false,
  })

  const set = (k: keyof ItemForm, v: ItemForm[keyof ItemForm]) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = () => {
    const price = parseFloat(form.price)
    const halfPrice = form.halfPrice.trim() ? parseFloat(form.halfPrice) : null
    if (!form.name.trim() || !form.categoryId || isNaN(price) || price < 0) return
    if (form.hasHalfFull && (halfPrice == null || isNaN(halfPrice) || halfPrice < 0 || halfPrice >= price)) return
    onSave({
      id: item?.id ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name: form.name.trim(),
      categoryId: form.categoryId,
      description: form.description.trim(),
      price,
      halfPrice,
      hasHalfFull: form.hasHalfFull,
      note: form.note.trim() || undefined,
      available: form.available,
      popular: form.popular,
    })
  }

  return (
    <Modal
      title={item ? 'Edit Item' : 'New Menu Item'}
      onClose={onClose}
      footer={
        <>
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-rim text-ink-2 text-sm font-medium hover:bg-canvas transition-colors">
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-2.5 rounded-xl bg-brand text-white text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            {item ? 'Save Changes' : 'Add Item'}
          </button>
        </>
      }
    >
      <FormField label="Name">
        <input value={form.name} onChange={e => set('name', e.target.value)} className={inputCls} placeholder="e.g. Flat White" />
      </FormField>
      <FormField label="Category">
        <select value={form.categoryId} onChange={e => set('categoryId', e.target.value)} className={inputCls}>
          {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
        </select>
      </FormField>
      <FormField label="Description">
        <textarea
          value={form.description}
          onChange={e => set('description', e.target.value)}
          rows={3}
          className={`${inputCls} resize-none`}
          placeholder="Describe this item…"
        />
      </FormField>
      <FormField label="Full Price (₹)">
        <input type="number" step="1" min="0" value={form.price} onChange={e => set('price', e.target.value)} className={inputCls} placeholder="0" />
      </FormField>
      <div className="flex items-center justify-between py-1 px-1 rounded-xl bg-brand-soft/50">
        <div>
          <p className="text-sm font-medium text-ink">Offer Half / Full</p>
          <p className="text-xs text-ink-3">Optional size selection for this item</p>
        </div>
        <Toggle checked={form.hasHalfFull} onChange={v => set('hasHalfFull', v)} label="Enable Half / Full pricing" />
      </div>
      {form.hasHalfFull && (
        <FormField label="Half Price (₹)">
          <input type="number" step="1" min="0" value={form.halfPrice} onChange={e => set('halfPrice', e.target.value)} className={inputCls} placeholder="e.g. 70" />
          <p className="text-[11px] text-ink-3 mt-1.5">Must be lower than the full price.</p>
        </FormField>
      )}
      <FormField label="Note (optional)">
        <input value={form.note} onChange={e => set('note', e.target.value)} className={inputCls} placeholder="e.g. Seasonal — ask barista" />
      </FormField>
      <div className="flex items-center justify-between py-1">
        <div>
          <p className="text-sm font-medium text-ink">Available</p>
          <p className="text-xs text-ink-3">Show this item on the menu</p>
        </div>
        <Toggle checked={form.available} onChange={v => set('available', v)} label="Available" />
      </div>
      <div className="flex items-center justify-between py-1">
        <div>
          <p className="text-sm font-medium text-ink">Popular</p>
          <p className="text-xs text-ink-3">Show the Popular badge</p>
        </div>
        <Toggle checked={form.popular} onChange={v => set('popular', v)} label="Popular" />
      </div>
    </Modal>
  )
}

/* ─── Category Modal ───────────────────────────────────────── */
function CategoryModal({ cat, onSave, onClose }: {
  cat: Category | null
  onSave: (c: Category) => void
  onClose: () => void
}) {
  const [form, setForm] = useState({ name: cat?.name ?? '', icon: cat?.icon ?? '', order: String(cat?.order ?? 1) })
  const set = (k: keyof typeof form, v: string) => setForm(f => ({ ...f, [k]: v }))

  return (
    <Modal
      title={cat ? 'Edit Category' : 'New Category'}
      onClose={onClose}
      footer={
        <>
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-rim text-ink-2 text-sm font-medium hover:bg-canvas transition-colors">Cancel</button>
          <button
            onClick={() => {
              if (!form.name.trim()) return
              onSave({
                id: cat?.id ?? form.name.toLowerCase().replace(/\s+/g, '-'),
                name: form.name.trim(),
                icon: form.icon.trim() || '📋',
                order: parseInt(form.order) || 1,
                active: cat?.active ?? true,
              })
            }}
            className="flex-1 py-2.5 rounded-xl bg-brand text-white text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            {cat ? 'Save Changes' : 'Add Category'}
          </button>
        </>
      }
    >
      <FormField label="Name"><input value={form.name} onChange={e => set('name', e.target.value)} className={inputCls} placeholder="e.g. Smoothies" /></FormField>
      <FormField label="Emoji / Icon"><input value={form.icon} onChange={e => set('icon', e.target.value)} className={inputCls} placeholder="🥤" /></FormField>
      <FormField label="Sort Order"><input type="number" min="1" value={form.order} onChange={e => set('order', e.target.value)} className={inputCls} /></FormField>
    </Modal>
  )
}

/* ─── Notice Modal ─────────────────────────────────────────── */
function NoticeModal({ notice, onSave, onClose }: {
  notice: Notice | null
  onSave: (n: Notice) => void
  onClose: () => void
}) {
  const [form, setForm] = useState({
    message: notice?.message ?? '',
    type: notice?.type ?? 'info' as 'info' | 'warning',
    active: notice?.active ?? true,
  })

  return (
    <Modal
      title={notice ? 'Edit Notice' : 'New Notice'}
      onClose={onClose}
      footer={
        <>
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-rim text-ink-2 text-sm font-medium hover:bg-canvas transition-colors">Cancel</button>
          <button
            onClick={() => {
              if (!form.message.trim()) return
              onSave({
                id: notice?.id ?? `n-${Date.now()}`,
                message: form.message.trim(),
                type: form.type,
                active: form.active,
              })
            }}
            className="flex-1 py-2.5 rounded-xl bg-brand text-white text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            {notice ? 'Save Changes' : 'Add Notice'}
          </button>
        </>
      }
    >
      <FormField label="Message">
        <textarea
          value={form.message}
          onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
          rows={3}
          className={`${inputCls} resize-none`}
          placeholder="Write your notice…"
        />
      </FormField>
      <FormField label="Type">
        <div className="flex gap-3">
          {(['info', 'warning'] as const).map(t => (
            <button
              key={t}
              type="button"
              onClick={() => setForm(f => ({ ...f, type: t }))}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium border transition-all ${
                form.type === t ? 'bg-brand text-white border-brand' : 'border-rim text-ink-2 bg-panel hover:bg-canvas'
              }`}
            >
              {t === 'info' ? 'ℹ️ Info' : '⚠️ Warning'}
            </button>
          ))}
        </div>
      </FormField>
      <div className="flex items-center justify-between py-1">
        <div>
          <p className="text-sm font-medium text-ink">Active</p>
          <p className="text-xs text-ink-3">Show this notice on the menu</p>
        </div>
        <Toggle checked={form.active} onChange={v => setForm(f => ({ ...f, active: v }))} label="Active" />
      </div>
    </Modal>
  )
}

/* ─── Dashboard ────────────────────────────────────────────── */
function Dashboard() {
  const { menuItems, categories, notices } = useAdminData()
  const available   = menuItems.filter(i => i.available).length
  const unavailable = menuItems.filter(i => !i.available).length
  const activeN     = notices.filter(n => n.active).length
  return (
    <div className="p-5 space-y-6">
      <div>
        <h2 className="text-xl font-bold font-serif text-ink">Dashboard</h2>
        <p className="text-sm text-ink-3 mt-0.5">Overview of your menu</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <StatCard label="Menu Items" value={menuItems.length} sub="Tap to manage" onClick={() => window.dispatchEvent(new CustomEvent('bougie:navigate', { detail: 'menu' }))} />
        <StatCard label="Categories" value={categories.length} sub="Tap to manage" onClick={() => window.dispatchEvent(new CustomEvent('bougie:navigate', { detail: 'categories' }))} />
        <StatCard label="Available" value={available} accent="success" sub="Tap to open menu" onClick={() => window.dispatchEvent(new CustomEvent('bougie:navigate', { detail: 'menu' }))} />
        <StatCard label="Unavailable" value={unavailable} accent={unavailable > 0 ? 'danger' : undefined} sub="Tap to open menu" onClick={() => window.dispatchEvent(new CustomEvent('bougie:navigate', { detail: 'menu' }))} />
      </div>
      <StatCard label="Active Notices" value={activeN} accent={activeN > 0 ? 'brand' : undefined} sub={activeN === 0 ? 'Tap to manage notices' : 'Tap to manage notices'} onClick={() => window.dispatchEvent(new CustomEvent('bougie:navigate', { detail: 'notices' }))} />

      <div className="glass-card rounded-2xl border border-rim divide-y divide-rim overflow-hidden">
        <div className="px-5 py-3">
          <p className="text-[11px] font-semibold text-ink-3 uppercase tracking-widest">Category Breakdown</p>
        </div>
        {categories.sort((a, b) => a.order - b.order).map(cat => {
          const count = menuItems.filter(i => i.categoryId === cat.id).length
          const avail = menuItems.filter(i => i.categoryId === cat.id && i.available).length
          return (
            <button type="button" key={cat.id} onClick={() => window.dispatchEvent(new CustomEvent('bougie:navigate', { detail: 'categories' }))} className="w-full flex items-center justify-between px-5 py-3.5 text-left hover:bg-canvas/70 transition-colors">
              <div className="flex items-center gap-2.5">
                <span className="text-lg">{cat.icon}</span>
                <span className="text-sm font-medium text-ink">{cat.name}</span>
              </div>
              <div className="text-right">
                <span className="text-sm font-mono text-ink">{avail}</span>
                <span className="text-sm text-ink-3 font-mono">/{count}</span>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ─── Menu Management ──────────────────────────────────────── */
function MenuManagement() {
  const { menuItems, categories, addMenuItem, updateMenuItem, deleteMenuItem, toggleAvailability } = useAdminData()
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [editItem, setEditItem] = useState<MenuItem | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  const filtered = menuItems
    .filter(i => catFilter === 'all' || i.categoryId === catFilter)
    .filter(i => !search || i.name.toLowerCase().includes(search.toLowerCase()))

  const openAdd = () => { setEditItem(null); setShowModal(true) }
  const openEdit = (item: MenuItem) => { setEditItem(item); setShowModal(true) }

  return (
    <div className="p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold font-serif text-ink">Menu Items</h2>
          <p className="text-sm text-ink-3 mt-0.5">{menuItems.length} total</p>
        </div>
        <button
          onClick={openAdd}
          className="shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand text-white text-sm font-semibold hover:opacity-90 transition-opacity"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 2v10M2 7h10" stroke="white" strokeWidth="2" strokeLinecap="round"/></svg>
          Add
        </button>
      </div>

      <input
        value={search}
        onChange={e => setSearch(e.target.value)}
        className={inputCls}
        placeholder="Search items…"
      />

      <div className="flex gap-2 overflow-x-auto pb-1">
        {[{ id: 'all', name: 'All', icon: '◎' }, ...categories.sort((a, b) => a.order - b.order)].map(cat => (
          <button
            key={cat.id}
            onClick={() => setCatFilter(cat.id)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-all ${
              catFilter === cat.id ? 'bg-brand text-white border-brand' : 'border-rim text-ink-2 hover:border-brand hover:text-brand'
            }`}
          >
            <span>{cat.icon}</span>
            <span>{cat.name}</span>
          </button>
        ))}
      </div>

      <div className="bg-panel rounded-2xl border border-rim overflow-hidden divide-y divide-rim">
        {filtered.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-3xl mb-3">🔍</p>
            <p className="text-sm text-ink-3">No items match your search</p>
          </div>
        ) : filtered.map(item => {
          const cat = categories.find(c => c.id === item.categoryId)
          const isConfirm = confirmDelete === item.id
          return (
            <div key={item.id} className="flex items-center gap-3 px-4 py-3.5">
              <div className={`w-2 h-2 rounded-full shrink-0 ${item.available ? 'bg-success' : 'bg-rim'}`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-medium text-ink">{item.name}</p>
                  {item.popular && <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-brand-soft text-brand">Popular</span>}
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <p className="text-xs text-ink-3">{cat?.icon} {cat?.name}</p>
                  <span className="text-ink-3 text-xs">·</span>
                  <p className="text-xs font-mono text-ink-2">{item.hasHalfFull && item.halfPrice != null ? `${formatPrice(item.halfPrice)} / ${formatPrice(item.price)}` : formatPrice(item.price)}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => toggleAvailability(item.id)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors ${
                    item.available
                      ? 'bg-[#E8F5EA] text-success hover:bg-[#D4EED7]'
                      : 'bg-canvas text-ink-3 hover:bg-rim border border-rim'
                  }`}
                  title={item.available ? 'Mark unavailable' : 'Mark available'}
                >
                  {item.available ? 'Available' : 'Off'}
                </button>
                {!isConfirm ? (
                  <>
                    <button
                      onClick={() => openEdit(item)}
                      className="w-8 h-8 flex items-center justify-center rounded-xl text-ink-3 hover:bg-canvas hover:text-ink transition-colors"
                      aria-label="Edit item"
                    >
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M9.5 2.5l2 2-7 7H2.5v-2l7-7z" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round"/></svg>
                    </button>
                    <button
                      onClick={() => setConfirmDelete(item.id)}
                      className="w-8 h-8 flex items-center justify-center rounded-xl text-ink-3 hover:bg-[var(--warn-bg)] hover:text-danger transition-colors"
                      aria-label="Delete item"
                    >
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 3.5h10M5 3.5V2.5h4v1M5.5 6v4M8.5 6v4M3 3.5l.7 8h6.6l.7-8" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => { deleteMenuItem(item.id); setConfirmDelete(null) }}
                      className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-danger text-white"
                    >Delete</button>
                    <button
                      onClick={() => setConfirmDelete(null)}
                      className="px-2.5 py-1 rounded-full text-[11px] font-medium border border-rim text-ink-2"
                    >Cancel</button>
                  </>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {showModal && (
        <ItemModal
          item={editItem}
          categories={categories}
          onClose={() => setShowModal(false)}
          onSave={item => {
            editItem ? updateMenuItem(item) : addMenuItem(item)
            setShowModal(false)
          }}
        />
      )}
    </div>
  )
}

/* ─── Category Management ──────────────────────────────────── */
function CategoryManagement() {
  const { categories, menuItems, addCategory, updateCategory, deleteCategory } = useAdminData()
  const [showModal, setShowModal] = useState(false)
  const [editCat, setEditCat] = useState<Category | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const sorted = [...categories].sort((a, b) => a.order - b.order)

  return (
    <div className="p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold font-serif text-ink">Categories</h2>
          <p className="text-sm text-ink-3 mt-0.5">{categories.length} total</p>
        </div>
        <button
          onClick={() => { setEditCat(null); setShowModal(true) }}
          className="shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand text-white text-sm font-semibold hover:opacity-90 transition-opacity"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 2v10M2 7h10" stroke="white" strokeWidth="2" strokeLinecap="round"/></svg>
          Add
        </button>
      </div>

      <div className="bg-panel rounded-2xl border border-rim overflow-hidden divide-y divide-rim">
        {sorted.map(cat => {
          const count = menuItems.filter(i => i.categoryId === cat.id).length
          const isConfirm = confirmDelete === cat.id
          return (
            <div key={cat.id} className="flex items-center gap-3 px-4 py-4">
              <span className="text-2xl w-8 text-center">{cat.icon}</span>
              <div className="flex-1">
                <p className="text-sm font-semibold text-ink">{cat.name}</p>
                <p className="text-xs text-ink-3 mt-0.5">{count} {count === 1 ? 'item' : 'items'} · Order {cat.order}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {!isConfirm ? (
                  <>
                    <button
                      onClick={() => { setEditCat(cat); setShowModal(true) }}
                      className="w-8 h-8 flex items-center justify-center rounded-xl text-ink-3 hover:bg-canvas hover:text-ink transition-colors"
                      aria-label="Edit category"
                    >
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M9.5 2.5l2 2-7 7H2.5v-2l7-7z" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round"/></svg>
                    </button>
                    <button
                      onClick={() => setConfirmDelete(cat.id)}
                      className="w-8 h-8 flex items-center justify-center rounded-xl text-ink-3 hover:bg-[var(--warn-bg)] hover:text-danger transition-colors"
                      aria-label="Delete category"
                    >
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 3.5h10M5 3.5V2.5h4v1M5.5 6v4M8.5 6v4M3 3.5l.7 8h6.6l.7-8" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    </button>
                  </>
                ) : (
                  <>
                    <button onClick={() => { deleteCategory(cat.id); setConfirmDelete(null) }} className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-danger text-white">Delete</button>
                    <button onClick={() => setConfirmDelete(null)} className="px-2.5 py-1 rounded-full text-[11px] font-medium border border-rim text-ink-2">Cancel</button>
                  </>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {showModal && (
        <CategoryModal
          cat={editCat}
          onClose={() => setShowModal(false)}
          onSave={cat => {
            editCat ? updateCategory(cat) : addCategory(cat)
            setShowModal(false)
          }}
        />
      )}
    </div>
  )
}

/* ─── Notice Management ────────────────────────────────────── */
function NoticeManagement() {
  const { notices, addNotice, updateNotice, deleteNotice } = useAdminData()
  const [showModal, setShowModal] = useState(false)
  const [editNotice, setEditNotice] = useState<Notice | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  return (
    <div className="p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold font-serif text-ink">Notices</h2>
          <p className="text-sm text-ink-3 mt-0.5">Shown to customers on the menu</p>
        </div>
        <button
          onClick={() => { setEditNotice(null); setShowModal(true) }}
          className="shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand text-white text-sm font-semibold hover:opacity-90 transition-opacity"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 2v10M2 7h10" stroke="white" strokeWidth="2" strokeLinecap="round"/></svg>
          Add
        </button>
      </div>

      {notices.length === 0 ? (
        <div className="py-16 text-center bg-panel rounded-2xl border border-rim">
          <p className="text-3xl mb-3">📣</p>
          <p className="text-sm text-ink-3">No notices yet</p>
        </div>
      ) : (
        <div className="bg-panel rounded-2xl border border-rim overflow-hidden divide-y divide-rim">
          {notices.map(notice => {
            const isConfirm = confirmDelete === notice.id
            return (
              <div key={notice.id} className="px-4 py-4">
                <div className="flex items-start gap-3">
                  <span className="text-base shrink-0 mt-0.5">{notice.type === 'warning' ? '⚠️' : 'ℹ️'}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-ink leading-relaxed line-clamp-2">{notice.message}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                        notice.type === 'warning' ? 'bg-[var(--warn-bg)] text-[var(--warn-ink)]' : 'bg-[var(--info-bg)] text-[var(--info-ink)]'
                      }`}>
                        {notice.type}
                      </span>
                      <div className="flex items-center gap-2">
                        <Toggle
                          checked={notice.active}
                          onChange={v => updateNotice({ ...notice, active: v })}
                          label={notice.active ? 'Active' : 'Inactive'}
                        />
                        <span className="text-xs text-ink-3">{notice.active ? 'Active' : 'Inactive'}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {!isConfirm ? (
                      <>
                        <button
                          onClick={() => { setEditNotice(notice); setShowModal(true) }}
                          className="w-8 h-8 flex items-center justify-center rounded-xl text-ink-3 hover:bg-canvas hover:text-ink transition-colors"
                          aria-label="Edit notice"
                        >
                          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M9.5 2.5l2 2-7 7H2.5v-2l7-7z" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round"/></svg>
                        </button>
                        <button
                          onClick={() => setConfirmDelete(notice.id)}
                          className="w-8 h-8 flex items-center justify-center rounded-xl text-ink-3 hover:bg-[var(--warn-bg)] hover:text-danger transition-colors"
                          aria-label="Delete notice"
                        >
                          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 3.5h10M5 3.5V2.5h4v1M5.5 6v4M8.5 6v4M3 3.5l.7 8h6.6l.7-8" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        </button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => { deleteNotice(notice.id); setConfirmDelete(null) }} className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-danger text-white">Delete</button>
                        <button onClick={() => setConfirmDelete(null)} className="px-2.5 py-1 rounded-full text-[11px] font-medium border border-rim text-ink-2">Cancel</button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showModal && (
        <NoticeModal
          notice={editNotice}
          onClose={() => setShowModal(false)}
          onSave={n => {
            editNotice ? updateNotice(n) : addNotice(n)
            setShowModal(false)
          }}
        />
      )}
    </div>
  )
}

/* ─── Admin Layout ─────────────────────────────────────────── */
type AdminView = 'dashboard' | 'menu' | 'categories' | 'notices'

const NAV = [
  { id: 'dashboard' as AdminView, label: 'Dashboard', icon: (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="2" y="2" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/><rect x="10" y="2" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/><rect x="2" y="10" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/><rect x="10" y="10" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/></svg>
  )},
  { id: 'menu' as AdminView, label: 'Menu', icon: (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M3 5h12M3 9h12M3 13h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
  )},
  { id: 'categories' as AdminView, label: 'Categories', icon: (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M2 4.5A1.5 1.5 0 013.5 3h3A1.5 1.5 0 018 4.5v3A1.5 1.5 0 016.5 9h-3A1.5 1.5 0 012 7.5v-3zM10 4.5A1.5 1.5 0 0111.5 3h3A1.5 1.5 0 0116 4.5v3A1.5 1.5 0 0114.5 9h-3A1.5 1.5 0 0110 7.5v-3zM2 11.5A1.5 1.5 0 013.5 10h3A1.5 1.5 0 018 11.5v3A1.5 1.5 0 016.5 16h-3A1.5 1.5 0 012 14.5v-3zM13 13h6M16 10v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
  )},
  { id: 'notices' as AdminView, label: 'Notices', icon: (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 2a7 7 0 100 14A7 7 0 009 2zm0 4v4m0 3v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
  )},
]

function AdminLayout({ onLogout }: { onLogout: () => void }) {
  const [view, setView] = useState<AdminView>('dashboard')
  const { theme, toggleTheme } = useTheme()

  useEffect(() => {
    const handler = (event: Event) => {
      const next = (event as CustomEvent<AdminView>).detail
      if (next) setView(next)
    }
    window.addEventListener('bougie:navigate', handler)
    return () => window.removeEventListener('bougie:navigate', handler)
  }, [])

  const content = {
    dashboard:  <Dashboard />,
    menu:       <MenuManagement />,
    categories: <CategoryManagement />,
    notices:    <NoticeManagement />,
  }[view]

  return (
    <div className="flex flex-col lg:flex-row h-dvh bg-canvas">

      {/* Desktop sidebar */}
      <aside className="glass-nav hidden lg:flex lg:flex-col w-60 border-r shrink-0">
        <div className="px-6 py-5 border-b border-rim">
          <h1 className="text-lg font-serif font-bold text-ink">Bougie Bistro</h1>
          <p className="text-[11px] text-ink-3 mt-0.5 uppercase tracking-widest">Staff Portal</p>
          <p className="text-[10px] text-ink-3 mt-2 leading-relaxed">Ashutosh Pundhir · <a href="mailto:ashutoshpundhir12@gmail.com" className="text-brand hover:underline">Contact</a></p>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV.map(item => (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`nav-item w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium border border-transparent ${
                view === item.id
                  ? 'nav-item-active text-brand'
                  : 'text-ink-2 hover:bg-canvas/60 hover:text-ink'
              }`}
            >
              <span className={view === item.id ? 'text-brand' : 'text-ink-3'}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
        <div className="px-3 py-4 border-t border-rim space-y-1">
          <button
            onClick={toggleTheme}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-ink-2 hover:bg-canvas hover:text-ink transition-all"
          >
            <span className="text-ink-3">{theme === 'light' ? '🌙' : '☀️'}</span>
            {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
          </button>
          <a
            href={CUSTOMER_APP_URL}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-ink-2 hover:bg-canvas hover:text-ink transition-all"
          >
            <span className="text-ink-3">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M7 9H15M3 9l3-3m-3 3l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </span>
            Customer Menu
          </a>
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-danger hover:bg-[var(--warn-bg)] transition-all"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M7 9h8M12 6l3 3-3 3M7 4H4a1 1 0 00-1 1v8a1 1 0 001 1h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile header */}
      <div className="glass-nav lg:hidden flex items-center justify-between px-4 py-3.5 border-b shrink-0">
        <h1 className="text-base font-serif font-bold text-ink">Bougie Bistro</h1>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="w-9 h-9 flex items-center justify-center rounded-full border border-rim text-ink-2"
            aria-label="Toggle theme"
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
          <button
            onClick={onLogout}
            className="w-9 h-9 flex items-center justify-center rounded-full border border-rim text-danger"
            aria-label="Sign out"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M6 8h7M10 5l3 3-3 3M6 3.5H3.5a1 1 0 00-1 1v7a1 1 0 001 1H6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
        </div>
      </div>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto lg:pb-0 pb-20">
        {content}
        <footer className="px-5 pb-6 pt-3 text-center text-[11px] text-ink-3">
          Made &amp; deployed by Ashutosh Pundhir · <a className="text-brand hover:underline" href="mailto:ashutoshpundhir12@gmail.com">ashutoshpundhir12@gmail.com</a> · <a className="text-brand hover:underline" href="tel:7060321872">7060321872</a>
        </footer>
      </main>

      {/* Mobile bottom nav */}
      <nav className="glass-nav lg:hidden flex border-t shrink-0" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        {NAV.map(item => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`nav-item flex-1 flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium rounded-xl mx-1.5 my-1 border border-transparent ${
              view === item.id ? 'nav-item-active text-brand' : 'text-ink-3 hover:bg-canvas/60 hover:text-ink'
            }`}
          >
            <span className={view === item.id ? 'text-brand' : 'text-ink-3'}>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  )
}

/* ─── Admin App ────────────────────────────────────────────── */
export default function AdminApp() {
  const { session, login, logout } = useAdminAuth()

  if (!session) {
    return <AdminLogin onLogin={login} />
  }

  return <AdminLayout onLogout={logout} />
}
