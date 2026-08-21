import { ThemeProvider } from '@/context/ThemeContext'
import { MenuDataProvider } from '@/context/MenuDataContext'
import { CartProvider } from '@/context/CartContext'
import CustomerMenu from '@/pages/CustomerMenu'

export default function App() {
  return (
    <ThemeProvider>
      <MenuDataProvider>
        <CartProvider>
          <CustomerMenu />
        </CartProvider>
      </MenuDataProvider>
    </ThemeProvider>
  )
}
