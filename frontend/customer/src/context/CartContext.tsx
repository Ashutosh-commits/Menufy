import { createContext, useContext, useState, type ReactNode } from 'react'

interface CartContextType {
  cart: Record<string, number>
  setQuantity: (itemId: string, qty: number) => void
  clearCart: () => void
}

const CartContext = createContext<CartContextType>(null!)

/**
 * Purely local, in-memory quantity/total selector. There is no ordering,
 * checkout, or payment flow, so this never talks to the backend and never
 * needs to survive a refresh — it's a "figure out what you might want"
 * helper for the customer, not an order.
 */
export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Record<string, number>>({})

  const setQuantity = (itemId: string, qty: number) =>
    setCart(prev => {
      if (qty <= 0) {
        const next = { ...prev }
        delete next[itemId]
        return next
      }
      return { ...prev, [itemId]: qty }
    })

  const clearCart = () => setCart({})

  return (
    <CartContext.Provider value={{ cart, setQuantity, clearCart }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
