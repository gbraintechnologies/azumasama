import { useEffect, useState } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { SiteDataProvider } from './context/SiteDataContext'
import { isAdminSubdomain } from './utils/subdomain'
import TopCornerNav from './components/TopCornerNav'
import LogoMenuButton from './components/LogoMenuButton'
import Footer from './components/Footer'
import HomePage from './pages/HomePage'
import BookingsPage from './pages/BookingsPage'
import ShopPage from './pages/ShopPage'
import AdminPortal from './pages/admin/AdminPortal'

function ScrollManager() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const scrollToHash = () => {
        const el = document.querySelector(hash)
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' })
        }
      }
      const timer = setTimeout(scrollToHash, 60)
      return () => clearTimeout(timer)
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash])

  return null
}

function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-black text-white relative">
      <ScrollManager />

      {/* Minimal Top-Corner Header: MUSIC (top-left) & SHOP (top-right) */}
      <TopCornerNav menuOpen={menuOpen} />

      {/* Enlarged Fixed Bottom-Center Azumasama Logo Button + Choreographed Menu */}
      <LogoMenuButton
        isOpen={menuOpen}
        onToggle={() => setMenuOpen((prev) => !prev)}
        onClose={() => setMenuOpen(false)}
      />

      <Routes>
        <Route path="/" element={<HomePage onOpenMenu={() => setMenuOpen(true)} />} />
        <Route path="/bookings" element={<BookingsPage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="*" element={<HomePage onOpenMenu={() => setMenuOpen(true)} />} />
      </Routes>

      <Footer />
    </div>
  )
}

function AppRouter() {
  const location = useLocation()
  const onAdminHost = isAdminSubdomain()

  // Automatically serve the Admin Portal at root on `admin.` subdomains (e.g. admin.azumasama.com or admin.localhost:5173)
  // and also allow `/admin` access on the main domain for convenience.
  if (onAdminHost || location.pathname.startsWith('/admin')) {
    return <AdminPortal />
  }

  return <PublicLayout />
}

export default function App() {
  return (
    <SiteDataProvider>
      <BrowserRouter>
        <AppRouter />
      </BrowserRouter>
    </SiteDataProvider>
  )
}
