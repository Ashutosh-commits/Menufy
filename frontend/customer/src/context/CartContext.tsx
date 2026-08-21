import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Portion } from '../../../../shared/types/menu'

export interface CartLine {
  itemId: string
  portion: Portion
  qty: number
}

interface CartContextType {
  cart: Record<string, CartLine>
  getQuantity: (itemId: string, portion: Portion) => number
  setQuantity: (itemId: string, portion: Portion, qty: number) => void
  clearCart: () => void
}

const CartContext = createContext<CartContextType>(null!)

function keyFor(itemId: string, portion: Portion) {
  return `${itemId}:${portion}`
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Record<string, CartLine>>({})

  const getQuantity = (itemId: string, portion: Portion) => cart[keyFor(itemId, portion)]?.qty ?? 0

  const setQuantity = (itemId: string, portion: Portion, qty: number) =>
    setCart(prev => {
      const key = keyFor(itemId, portion)
      if (qty <= 0) {
        const next = { ...prev }
        delete next[key]
        return next
      }
      return { ...prev, [key]: { itemId, portion, qty } }
    })

  const clearCart = () => setCart({})

  return (
    <CartContext.Provider value={{ cart, getQuantity, setQuantity, clearCart }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
