import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useSiteData } from '../context/SiteDataContext'

// Molten metal droplets that drip down from the superheated Azumasama logo & ring into the bottom pool
const MOLTEN_DROPS = [
  { dx: -24, dy: -8, r: 9, delay: '60ms' },
  { dx: 0, dy: -16, r: 12, delay: '0ms' },
  { dx: 24, dy: -6, r: 9, delay: '95ms' },
  { dx: -13, dy: 4, r: 10, delay: '180ms' },
  { dx: 14, dy: 2, r: 10, delay: '220ms' },
  { dx: -34, dy: 6, r: 7, delay: '270ms' },
  { dx: 34, dy: 8, r: 7, delay: '310ms' },
]

/**
 * Heated Molten-Metal Menu Animation:
 * 1. Click emblem -> Logo & circular ring superheat to white-hot chrome-cyan and physically
 *    melt downward under gravity into gooey, surface-tension-merged liquid metal droplets.
 * 2. The molten droplets pool on the bottom screen edge and flow outward symmetrically as
 *    multi-layered liquid metal streams (heat aura + liquid chrome + white-hot core + leading
 *    incandescent liquid beads) tracing purely around all 4 outer screen edges.
 * 3. As the molten streams climb the left & right edges, the floating menu pills glide in
 *    from the FAR LEFT and FAR RIGHT over a very transparent backdrop.
 * 4. Closing pulls the molten liquid back down into the ring and re-forges the Azumasama logo.
 */
export default function LogoMenuButton({ isOpen, onToggle, onClose }) {
  const { data: artistData } = useSiteData()
  const navigate = useNavigate()
  const location = useLocation()

  // phase: 'closed' | 'opening' | 'open' | 'closing'
  const [phase, setPhase] = useState('closed')
  const [hasInteracted, setHasInteracted] = useState(false)
  const [meltKey, setMeltKey] = useState(0)
  const [vp, setVp] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1440,
    h: typeof window !== 'undefined' ? window.innerHeight : 900,
  }))
  const timersRef = useRef([])

  useEffect(() => {
    const onResize = () =>
      setVp({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const clearTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id))
    timersRef.current = []
  }

  useEffect(() => {
    clearTimers()

    if (isOpen) {
      setHasInteracted(true)
      setMeltKey((k) => k + 1)
      setPhase('opening')

      const frameTimer = setTimeout(() => {
        setPhase('open')
      }, 35)
      timersRef.current.push(frameTimer)
    } else if (phase !== 'closed') {
      setPhase('closing')
      const closeTimer = setTimeout(() => {
        setPhase('closed')
      }, 1560)
      timersRef.current.push(closeTimer)
    }

    return clearTimers
  }, [isOpen])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  useEffect(() => {
    document.body.style.overflow = phase !== 'closed' ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [phase])

  const handleLinkClick = (to) => {
    onClose()
    if (to === '/') {
      if (location.pathname === '/') {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } else {
        navigate('/')
      }
      return
    }
    if (to.startsWith('/#')) {
      const hash = to.slice(1)
      if (location.pathname === '/') {
        const target = document.querySelector(hash)
        if (target) target.scrollIntoView({ behavior: 'smooth' })
      } else {
        navigate(to)
      }
      return
    }
    navigate(to)
  }

  // Pixel-exact geometry synced with the viewport so molten stroke & beads align 100% flush
  const isDesktop = vp.w >= 640
  const btnSize = isDesktop ? 108 : 96
  const r = btnSize / 2
  const bottomOffset = isDesktop ? 26 : 18
  const pad = isDesktop ? 16 : 10

  const cx = vp.w / 2
  const cy = vp.h - bottomOffset - r
  const bottomY = vp.h - pad
  const dripDist = Math.max(46, bottomY - cy + 8)

  // Continuous molten liquid streams pouring from bottom of circle -> bottom edge -> up outer sides -> top-center
  const leftEdgePath = `M ${cx} ${cy + r} L ${cx} ${bottomY} L ${pad} ${bottomY} L ${pad} ${pad} L ${cx} ${pad}`
  const rightEdgePath = `M ${cx} ${cy + r} L ${cx} ${bottomY} L ${vp.w - pad} ${bottomY} L ${vp.w - pad} ${pad} L ${cx} ${pad}`

  const isOverlayMounted = phase !== 'closed'
  const isDrawn = phase === 'open'
  const isClosing = phase === 'closing'

  const leftSocials = artistData.socials.slice(0, 2)
  const rightSocials = artistData.socials.slice(2, 4)

  return (
    <>
      {/* Fullscreen Transparent Menu Portal */}
      {isOverlayMounted && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation menu"
          className="fixed inset-0 z-40 flex flex-col items-center justify-center overflow-hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose()
          }}
        >
          {/* Very Transparent Backdrop Veil — hero video stays clearly visible */}
          <div
            aria-hidden="true"
            onClick={onClose}
            className={`menu-sheer-backdrop absolute inset-0 bg-black/26 backdrop-blur-[3px] ${
              isDrawn ? 'is-open' : isClosing ? 'is-closing' : ''
            }`}
          />

          {/* Molten Liquid Metal SVG Layer: Gooey melting drips + liquid pool + triple-layer flowing perimeter */}
          <svg
            aria-hidden="true"
            width={vp.w}
            height={vp.h}
            viewBox={`0 0 ${vp.w} ${vp.h}`}
            className="pointer-events-none fixed inset-0 z-10 overflow-visible"
          >
            <defs>
              {/* True SVG Gooey Surface-Tension Filter so dripping metal merges organically */}
              <filter id="azuma-molten-goo" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="6.5" result="blur" />
                <feColorMatrix
                  in="blur"
                  mode="matrix"
                  values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"
                  result="goo"
                />
                <feComposite in="SourceGraphic" in2="goo" operator="atop" />
              </filter>

              {/* Molten Metal Gradient: white-hot core -> molten cyan chrome -> deep cobalt heat */}
              <linearGradient id="azuma-molten-chrome" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                <stop offset="28%" stopColor="#7CEBFF" stopOpacity="1" />
                <stop offset="68%" stopColor="#00D4FF" stopOpacity="0.98" />
                <stop offset="100%" stopColor="#E6FBFF" stopOpacity="0.96" />
              </linearGradient>

              <linearGradient id="azuma-molten-aura" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#00D4FF" stopOpacity="0.9" />
                <stop offset="55%" stopColor="#0A66E8" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#00D4FF" stopOpacity="0.85" />
              </linearGradient>

              <radialGradient id="azuma-drop-grad" cx="40%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="45%" stopColor="#7CEBFF" />
                <stop offset="100%" stopColor="#00B8FF" />
              </radialGradient>
            </defs>

            {/* GOOEY MELTING DROPLETS & LIQUID POOL (fires as logo & ring melt down into the bottom edge) */}
            {!isClosing && (
              <g
                key={meltKey}
                style={{ filter: 'drop-shadow(0 0 14px rgba(0, 212, 255, 0.95))' }}
              >
                <g filter="url(#azuma-molten-goo)">
                  {MOLTEN_DROPS.map((drop, i) => (
                    <circle
                      key={i}
                      cx={cx + drop.dx}
                      cy={cy + drop.dy}
                      r={drop.r}
                      fill="url(#azuma-drop-grad)"
                      style={{
                        '--drip-dist': `${dripDist - drop.dy}px`,
                        animationDelay: drop.delay,
                      }}
                      className="molten-drop"
                    />
                  ))}
                  {/* Glowing Molten Puddle blooming where the liquid metal hits the bottom edge */}
                  <ellipse
                    cx={cx}
                    cy={bottomY}
                    rx={54}
                    ry={9}
                    fill="url(#azuma-drop-grad)"
                    className="molten-puddle"
                  />
                </g>
              </g>
            )}

            {/* LAYER 1: Molten Heat Aura (sleek cyan-cobalt glow) */}
            <g style={{ filter: 'blur(3px)' }} className="molten-aura-pulse">
              <path
                d={leftEdgePath}
                fill="none"
                stroke="url(#azuma-molten-aura)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength="100"
                className={`travel-line-path ${
                  isDrawn ? 'is-drawn' : isClosing ? 'is-retracting' : ''
                }`}
              />
              <path
                d={rightEdgePath}
                fill="none"
                stroke="url(#azuma-molten-aura)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength="100"
                className={`travel-line-path ${
                  isDrawn ? 'is-drawn' : isClosing ? 'is-retracting' : ''
                }`}
              />
            </g>

            {/* LAYER 2: Thin Liquid Chrome-Cyan Metal Stream */}
            <g style={{ filter: 'drop-shadow(0 0 6px rgba(0, 212, 255, 0.85))' }}>
              <path
                d={leftEdgePath}
                fill="none"
                stroke="url(#azuma-molten-chrome)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength="100"
                className={`travel-line-path ${
                  isDrawn ? 'is-drawn' : isClosing ? 'is-retracting' : ''
                }`}
              />
              <path
                d={rightEdgePath}
                fill="none"
                stroke="url(#azuma-molten-chrome)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength="100"
                className={`travel-line-path ${
                  isDrawn ? 'is-drawn' : isClosing ? 'is-retracting' : ''
                }`}
              />
            </g>

            {/* LAYER 3: Razor-Thin White-Hot Incandescent Filament Core */}
            <path
              d={leftEdgePath}
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.88"
              strokeWidth="0.65"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength="100"
              className={`travel-line-path ${
                isDrawn ? 'is-drawn' : isClosing ? 'is-retracting' : ''
              }`}
            />
            <path
              d={rightEdgePath}
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.88"
              strokeWidth="0.65"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength="100"
              className={`travel-line-path ${
                isDrawn ? 'is-drawn' : isClosing ? 'is-retracting' : ''
              }`}
            />

            {/* Glowing Molten Corner Beads along the outer frame */}
            <g
              style={{ filter: 'drop-shadow(0 0 6px rgba(0, 212, 255, 0.9))' }}
              className={`transition-opacity duration-700 ${
                isDrawn ? 'opacity-100 delay-[1700ms]' : 'opacity-0'
              }`}
            >
              <circle cx={pad} cy={pad} r="2.2" fill="#FFFFFF" />
              <circle cx={vp.w - pad} cy={pad} r="2.2" fill="#FFFFFF" />
              <circle cx={pad} cy={bottomY} r="2.2" fill="#00D4FF" />
              <circle cx={vp.w - pad} cy={bottomY} r="2.2" fill="#00D4FF" />
            </g>
          </svg>

          {/* White-Hot Leading Molten Liquid Beads riding the exact front tip of the flowing streams */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
          >
            <span
              key={`left-head-${meltKey}-${isClosing ? 'close' : 'open'}`}
              style={{ offsetPath: `path("${leftEdgePath}")` }}
              className={`fixed top-0 left-0 w-[8px] h-[8px] rounded-full bg-white shadow-[0_0_10px_#ffffff,0_0_20px_#00D4FF,0_0_32px_#00D4FF] ${
                isDrawn ? 'molten-head-open' : isClosing ? 'molten-head-close' : 'opacity-0'
              }`}
            />
            <span
              key={`right-head-${meltKey}-${isClosing ? 'close' : 'open'}`}
              style={{ offsetPath: `path("${rightEdgePath}")` }}
              className={`fixed top-0 left-0 w-[8px] h-[8px] rounded-full bg-white shadow-[0_0_10px_#ffffff,0_0_20px_#00D4FF,0_0_32px_#00D4FF] ${
                isDrawn ? 'molten-head-open' : isClosing ? 'molten-head-close' : 'opacity-0'
              }`}
            />
          </div>

          {/* Responsive Flex Column — guarantees ZERO overlap between brand, 7 pills, socials, and bottom X button on any screen height */}
          <div className="relative z-20 w-full h-full flex flex-col items-center justify-between pt-[28px] sm:pt-[36px] pb-[132px] sm:pb-[152px] px-6 gap-3 pointer-events-none">
            {/* Top-Center Floating Brand Lockup: AZUMA glides from FAR LEFT, SAMA from FAR RIGHT */}
            <button
              type="button"
              onClick={() => handleLinkClick('/')}
              className="pointer-events-auto shrink-0 flex items-center gap-0.5 cursor-pointer"
            >
              <span
                style={{ animationDelay: isClosing ? '0ms' : '1240ms' }}
                className={`font-display font-extrabold uppercase tracking-[0.24em] text-[15px] sm:text-[17px] text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)] ${
                  isClosing ? 'menu-exit-left' : 'menu-from-left'
                }`}
              >
                {artistData.brandParts.first}
              </span>
              <span
                style={{ animationDelay: isClosing ? '0ms' : '1240ms' }}
                className={`font-display font-extrabold uppercase tracking-[0.24em] text-[15px] sm:text-[17px] text-[#00D4FF] drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)] ${
                  isClosing ? 'menu-exit-right' : 'menu-from-right'
                }`}
              >
                {artistData.brandParts.second}
              </span>
            </button>

            {/* Floating Glass Pill Stack (No Card) — Alternating from FAR LEFT and FAR RIGHT */}
            <nav
              aria-label="Overlay menu"
              className="pointer-events-auto flex-1 min-h-0 flex flex-col items-center justify-center gap-[clamp(8px,1.5vh,15px)] w-full"
            >
              {artistData.menuLinks.map((item, idx) => {
                const fromLeft = idx % 2 === 0
                const isCurrentRoute =
                  item.to === location.pathname && !item.to.includes('#')
                const animClass = isClosing
                  ? fromLeft
                    ? 'menu-exit-left'
                    : 'menu-exit-right'
                  : fromLeft
                  ? 'menu-from-left'
                  : 'menu-from-right'

                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleLinkClick(item.to)}
                    style={{
                      animationDelay: isClosing
                        ? `${(artistData.menuLinks.length - 1 - idx) * 45}ms`
                        : `${1340 + idx * 140}ms`,
                    }}
                    className={`${animClass} ts-glass-pill min-w-[224px] sm:min-w-[260px] h-[clamp(34px,5.2vh,44px)] px-7 flex items-center justify-center text-[12px] sm:text-[13px] font-medium cursor-pointer shadow-[0_6px_28px_rgba(0,0,0,0.35)]`}
                  >
                    <span
                      className={
                        isCurrentRoute ? 'text-[#00D4FF]' : 'text-white'
                      }
                    >
                      {item.label}
                    </span>
                  </button>
                )
              })}
            </nav>

            {/* Bottom Floating Socials — Normal flex flow above the X button, never collides with pills */}
            <div className="pointer-events-auto shrink-0 flex items-center gap-6 sm:gap-7 text-[11px] uppercase tracking-[0.2em] text-white/75 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
              <div
                style={{ animationDelay: isClosing ? '0ms' : '2240ms' }}
                className={`flex items-center gap-5 sm:gap-6 ${
                  isClosing ? 'menu-exit-left' : 'menu-from-left'
                }`}
              >
                {leftSocials.map((s) => (
                  <a
                    key={s.platform}
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#00D4FF] transition-colors"
                  >
                    {s.platform}
                  </a>
                ))}
              </div>

              <span
                aria-hidden="true"
                className={`w-1 h-1 rounded-full bg-[#00D4FF]/80 transition-opacity duration-700 ${
                  isDrawn ? 'opacity-100 delay-[2200ms]' : 'opacity-0'
                }`}
              />

              <div
                style={{ animationDelay: isClosing ? '0ms' : '2240ms' }}
                className={`flex items-center gap-5 sm:gap-6 ${
                  isClosing ? 'menu-exit-right' : 'menu-from-right'
                }`}
              >
                {rightSocials.map((s) => (
                  <a
                    key={s.platform}
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#00D4FF] transition-colors"
                  >
                    {s.platform}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Enlarged Fixed Bottom-Center Circular Logo Button */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Close navigation menu' : 'Open Azumasama navigation menu'}
        className={`fixed bottom-[18px] sm:bottom-[26px] left-1/2 -translate-x-1/2 z-50 w-[96px] h-[96px] sm:w-[108px] sm:h-[108px] rounded-full ts-logo-btn flex items-center justify-center cursor-pointer group ${
          isOpen ? 'is-active' : ''
        }`}
      >
        {/* THE CIRCULAR RING AROUND THE ICON: Heats up & melts downward into the liquid metal stream */}
        <svg
          aria-hidden="true"
          viewBox="0 0 108 108"
          style={{ filter: 'drop-shadow(0 0 8px rgba(0, 212, 255, 0.85))' }}
          className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
        >
          <defs>
            <linearGradient id="azuma-ring-molten" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#00D4FF" />
              <stop offset="65%" stopColor="#7CEBFF" />
              <stop offset="100%" stopColor="#FFFFFF" />
            </linearGradient>
          </defs>
          {/* Left Half of Circular Ring (melts from top -> bottom) */}
          <path
            d="M 54 1.5 A 52.5 52.5 0 0 0 54 106.5"
            fill="none"
            stroke="url(#azuma-ring-molten)"
            strokeWidth="1.6"
            strokeLinecap="round"
            pathLength="100"
            className={`ring-arc-path ${
              isDrawn ? 'is-unwound' : isClosing ? 'is-rewinding' : ''
            }`}
          />
          {/* Right Half of Circular Ring (melts from top -> bottom) */}
          <path
            d="M 54 1.5 A 52.5 52.5 0 0 1 54 106.5"
            fill="none"
            stroke="url(#azuma-ring-molten)"
            strokeWidth="1.6"
            strokeLinecap="round"
            pathLength="100"
            className={`ring-arc-path ${
              isDrawn ? 'is-unwound' : isClosing ? 'is-rewinding' : ''
            }`}
          />
        </svg>

        {/* Uploaded Azumasama Character Logo — superheats & melts downward into liquid metal on click, re-forges on close */}
        <img
          src={artistData.logo}
          alt="Azumasama Logo"
          style={
            !isOpen && hasInteracted ? { animationDelay: '780ms' } : undefined
          }
          className={`ts-logo-img h-[72px] sm:h-[82px] w-auto object-contain select-none drop-shadow-[0_4px_14px_rgba(0,212,255,0.4)] ${
            isOpen
              ? 'animate-logo-melt pointer-events-none'
              : hasInteracted
              ? 'opacity-0 animate-logo-reforge'
              : 'transition-transform duration-[222ms] ease-[cubic-bezier(0.4,0,0.2,1)]'
          }`}
        />

        {/* Crisp Dotted/Geometric X Close Icon (fades in after the mascot finishes melting down) */}
        <span
          aria-hidden="true"
          className={`absolute inset-0 flex items-center justify-center transition-all duration-700 ${
            isOpen
              ? 'scale-100 opacity-100 rotate-0 delay-700'
              : 'scale-50 opacity-0 -rotate-45 delay-0'
          }`}
        >
          <svg
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="none"
            className="text-white group-hover:text-[#00D4FF] transition-colors"
          >
            <line
              x1="5"
              y1="5"
              x2="19"
              y2="19"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeDasharray="2 3.2"
            />
            <line
              x1="19"
              y1="5"
              x2="5"
              y2="19"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeDasharray="2 3.2"
            />
          </svg>
        </span>

        {/* Subtle Hover Label (only shown when menu is completely closed) */}
        {phase === 'closed' && (
          <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-black/80 border border-white/15 text-[10px] uppercase tracking-[0.2em] text-white/85 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 whitespace-nowrap">
            Menu
          </span>
        )}
      </button>
    </>
  )
}
