import { useEffect, useState } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import TopCornerNav from './components/TopCornerNav'
import LogoMenuButton from './components/LogoMenuButton'
import Footer from './components/Footer'
import HomePage from './pages/HomePage'
import BookingsPage from './pages/BookingsPage'
import ShopPage from './pages/ShopPage'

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

function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-black text-white relative">
      <ScrollManager />

      {/* Minimal Top-Corner Header: MUSIC (top-left) & SHOP (top-right) */}
      <TopCornerNav menuOpen={menuOpen} />

      {/* Enlarged Fixed Bottom-Center Azumasama Logo Button + Fullscreen Glass Menu */}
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

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  )
}
