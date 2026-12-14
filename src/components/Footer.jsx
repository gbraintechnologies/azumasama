import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useSiteData } from '../context/SiteDataContext'

/**
 * Kweku Smoke Section 8 Reference:
 * Full-bleed Electric Cyan brand footer with crisp deep ink (#050C1B) typography.
 * Extra bottom padding clears the enlarged 96px/108px fixed LogoMenuButton cleanly.
 */
export default function Footer() {
  const { data: artistData } = useSiteData()
  const navigate = useNavigate()
  const location = useLocation()
  const { brandParts, socials, copyrightYear, logo } = artistData

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'Music', to: '/#music' },
    { label: 'Shows', to: '/#shows' },
    { label: 'Gallery', to: '/#gallery' },
    { label: 'Shop', to: '/shop' },
    { label: 'Bookings', to: '/bookings' },
  ]

  const handleLink = (to) => {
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
    <footer className="relative overflow-hidden bg-[#00D4FF] text-[#050C1B] pt-16 pb-40 sm:pb-36">
      {/* Subtle Oversized Character Watermark Silhouette on Right Edge */}
      <img
        src={logo}
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none hidden md:block absolute -right-8 -bottom-10 h-[340px] w-auto opacity-[0.12] mix-blend-multiply"
      />

      <div className="wrap relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr] gap-10 pb-12 border-b border-[#050C1B]/15">
          {/* Col 1: Brand Mark + Character Crest */}
          <div>
            <Link to="/" className="inline-flex items-center gap-3.5 group">
              <span className="w-12 h-12 rounded-full bg-[#050C1B] flex items-center justify-center p-1.5 shadow-md">
                <img
                  src={logo}
                  alt="Azumasama Logo"
                  className="h-9 w-auto object-contain"
                />
              </span>
              <span className="text-[36px] sm:text-[42px] leading-none tracking-[-0.03em] font-medium text-[#050C1B]">
                {brandParts.first}
                <em className="font-serif-italic font-normal">
                  {brandParts.second}
                </em>
              </span>
            </Link>
            <p className="mt-4 text-[15px] text-[#050C1B]/75 max-w-xs leading-relaxed">
              {artistData.tagline}
            </p>
          </div>

          {/* Col 2: Navigation Links */}
          <div>
            <span className="block text-[11px] uppercase tracking-[0.18em] font-semibold text-[#050C1B]/55 mb-4">
              Explore
            </span>
            <ul className="space-y-2.5 text-[17px] font-medium">
              {navLinks.map((link) => (
                <li key={link.label}>
                  <button
                    type="button"
                    onClick={() => handleLink(link.to)}
                    className="hover:opacity-65 transition-opacity cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Socials */}
          <div>
            <span className="block text-[11px] uppercase tracking-[0.18em] font-semibold text-[#050C1B]/55 mb-4">
              Follow
            </span>
            <ul className="space-y-2.5 text-[17px] font-medium">
              {socials.map((s) => (
                <li key={s.platform}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:opacity-65 transition-opacity"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="mt-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[14px] font-medium text-[#050C1B]/75">
          <p>© {copyrightYear} {artistData.name}. All rights reserved.</p>
          <p>Official Artist Website · Management & Bookings</p>
        </div>
      </div>
    </footer>
  )
}
