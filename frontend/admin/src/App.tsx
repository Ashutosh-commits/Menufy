import { ThemeProvider } from '@/context/ThemeContext'
import { AdminAuthProvider } from '@/context/AdminAuthContext'
import { AdminDataProvider } from '@/context/AdminDataContext'
import AdminApp from '@/pages/AdminApp'

export default function App() {
  return (
    <ThemeProvider>
      <AdminAuthProvider>
        <AdminDataProvider>
          <AdminApp />
        </AdminDataProvider>
      </AdminAuthProvider>
    </ThemeProvider>
  )
}
