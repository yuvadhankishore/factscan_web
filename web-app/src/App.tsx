import { BrowserRouter } from 'react-router-dom'
import { AppRoutes } from '@/routes'
import { AuthProvider, ThemeProvider, ToastProvider } from '@/store'

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  )
}
