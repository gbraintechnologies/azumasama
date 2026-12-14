import { useLocation, useNavigate } from 'react-router-dom'
import { useSiteData } from '../context/SiteDataContext'

/**
 * Minimalist Corner Header (Travis Scott reference):
 * Only two sleek frosted glass pill links pinned at the top-left (MUSIC)
 * and top-right (SHOP) corners. Fades cleanly when the fullscreen Logo Menu is open.
 */
export default function TopCornerNav({ menuOpen }) {
  const { data: artistData } = useSiteData()
  const navigate = useNavigate()
  const location = useLocation()
  const { topLeftLink, topRightLink } = artistData.hero

  const handleNav = (to) => {
    if (to.startsWith('/#')) {
      const hash = to.slice(1)
      if (location.pathname === '/') {
        const el = document.querySelector(hash)
        if (el) el.scrollIntoView({ behavior: 'smooth' })
      } else {
        navigate(to)
      }
      return
    }
    navigate(to)
  }

  return (
    <header
      aria-label="Primary corner navigation"
      className={`fixed top-[20px] sm:top-[28px] inset-x-[18px] sm:inset-x-[32px] z-30 flex items-center justify-between pointer-events-none transition-opacity duration-300 ${
        menuOpen ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Top-Left Corner: MUSIC */}
      <button
        type="button"
        onClick={() => handleNav(topLeftLink.to)}
        className={`pointer-events-auto ts-glass-pill px-4 sm:px-5 h-[36px] sm:h-[38px] inline-flex items-center justify-center text-[12px] sm:text-[13px] font-medium cursor-pointer ${
          location.pathname === '/' && location.hash === '#music'
            ? 'border-[#00D4FF]/80 text-[#00D4FF]'
            : 'text-white'
        }`}
      >
        {topLeftLink.label}
      </button>

      {/* Top-Right Corner: SHOP */}
      <button
        type="button"
        onClick={() => handleNav(topRightLink.to)}
        className={`pointer-events-auto ts-glass-pill px-4 sm:px-5 h-[36px] sm:h-[38px] inline-flex items-center justify-center text-[12px] sm:text-[13px] font-medium cursor-pointer ${
          location.pathname === '/shop'
            ? 'border-[#00D4FF]/80 bg-[#00D4FF]/15 text-[#00D4FF]'
            : 'text-white'
        }`}
      >
        {topRightLink.label}
      </button>
    </header>
  )
}
