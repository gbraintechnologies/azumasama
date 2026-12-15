import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useSiteData } from '../context/SiteDataContext'

const DISSOLVE_PARTICLES = [
  { px: '-58px', py: '-64px', size: 6, delay: '0ms' },
  { px: '62px', py: '-58px', size: 5, delay: '35ms' },
  { px: '-82px', py: '-18px', size: 4, delay: '50ms' },
  { px: '84px', py: '-22px', size: 5, delay: '25ms' },
  { px: '-34px', py: '-88px', size: 4, delay: '65ms' },
  { px: '30px', py: '-92px', size: 6, delay: '20ms' },
  { px: '-68px', py: '26px', size: 4, delay: '45ms' },
  { px: '70px', py: '24px', size: 4, delay: '40ms' },
  { px: '0px', py: '-102px', size: 5, delay: '15ms' },
  { px: '-44px', py: '-42px', size: 7, delay: '55ms' },
  { px: '46px', py: '-46px', size: 7, delay: '70ms' },
]

/**
 * Choreographed Ring-to-Outer-Edges + Far Left/Right Floating Menu:
 * 1. Click emblem -> Logo dissolves into cyan sparks while its circular border ring
 *    unwinds from top down into the bottom of the circle.
 * 2. That exact line emerges from the bottom of the circle, travels purely around the
 *    outer screen edges (bottom -> left & right edges -> meeting flush at top-center).
 * 3. As the line climbs up the left & right edges, the floating menu pills (no card!)
 *    glide all the way in from the FAR LEFT and FAR RIGHT edges over a very transparent
 *    backdrop so the hero video remains clearly visible behind them.
 */
export default function LogoMenuButton({ isOpen, onToggle, onClose }) {
  const { data: artistData } = useSiteData()
  const navigate = useNavigate()
  const location = useLocation()

  // phase: 'closed' | 'opening' | 'open' | 'closing'
  const [phase, setPhase] = useState('closed')
  const [hasInteracted, setHasInteracted] = useState(false)
  const [burstKey, setBurstKey] = useState(0)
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
      setBurstKey((k) => k + 1)
      setPhase('opening')

      const frameTimer = setTimeout(() => {
        setPhase('open')
      }, 35)
      timersRef.current.push(frameTimer)
    } else if (phase !== 'closed') {
      setPhase('closing')
      const closeTimer = setTimeout(() => {
        setPhase('closed')
      }, 1520)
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

  // Pixel-exact geometry synced with the viewport so stroke-dashoffset is 100% accurate
  const isDesktop = vp.w >= 640
  const btnSize = isDesktop ? 108 : 96
  const r = btnSize / 2
  const bottomOffset = isDesktop ? 26 : 18
  const pad = isDesktop ? 16 : 10

  const cx = vp.w / 2
  const cy = vp.h - bottomOffset - r

  // Continuous lines emerging from the bottom of the icon circle and framing ONLY the outer screen edges
  const leftEdgePath = `M ${cx} ${cy + r} L ${cx} ${vp.h - pad} L ${pad} ${vp.h - pad} L ${pad} ${pad} L ${cx} ${pad}`
  const rightEdgePath = `M ${cx} ${cy + r} L ${cx} ${vp.h - pad} L ${vp.w - pad} ${vp.h - pad} L ${vp.w - pad} ${pad} L ${cx} ${pad}`

  const isOverlayMounted = phase !== 'closed'
  const isDrawn = phase === 'open'
  const isClosing = phase === 'closing'

  const leftSocials = artistData.socials.slice(0, 2)
  const rightSocials = artistData.socials.slice(2, 4)

  return (
    <>
      {/* Fullscreen Transparent Menu Portal (No Card — Open Floating Pills) */}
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
          {/* Very Transparent Backdrop Veil — hero video / site stays clearly visible */}
          <div
            aria-hidden="true"
            onClick={onClose}
            className={`menu-sheer-backdrop absolute inset-0 bg-black/26 backdrop-blur-[3px] ${
              isDrawn ? 'is-open' : isClosing ? 'is-closing' : ''
            }`}
          />

          {/* Pixel-Matched SVG Layer: Line unwinds from icon circle and traces ONLY the outer screen edges */}
          <svg
            aria-hidden="true"
            width={vp.w}
            height={vp.h}
            viewBox={`0 0 ${vp.w} ${vp.h}`}
            style={{ filter: 'drop-shadow(0 0 8px rgba(0, 212, 255, 0.85))' }}
            className="pointer-events-none fixed inset-0 z-10 overflow-visible"
          >
            <defs>
              <linearGradient id="azuma-edge-outer" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#00D4FF" stopOpacity="0.98" />
                <stop offset="60%" stopColor="#7CEBFF" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.92" />
              </linearGradient>
            </defs>

            {/* Left Outer Perimeter Line (bottom of circle -> bottom-left -> top-left -> top-center) */}
            <path
              d={leftEdgePath}
              fill="none"
              stroke="url(#azuma-edge-outer)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength="100"
              className={`travel-line-path ${
                isDrawn ? 'is-drawn' : isClosing ? 'is-retracting' : ''
              }`}
            />

            {/* Right Outer Perimeter Line (bottom of circle -> bottom-right -> top-right -> top-center) */}
            <path
              d={rightEdgePath}
              fill="none"
              stroke="url(#azuma-edge-outer)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength="100"
              className={`travel-line-path ${
                isDrawn ? 'is-drawn' : isClosing ? 'is-retracting' : ''
              }`}
            />

            {/* Subtle Glowing Corner Dots along the outer screen frame */}
            <g
              className={`transition-opacity duration-700 ${
                isDrawn ? 'opacity-100 delay-[1600ms]' : 'opacity-0'
              }`}
            >
              <circle cx={pad} cy={pad} r="3" fill="#00D4FF" />
              <circle cx={vp.w - pad} cy={pad} r="3" fill="#00D4FF" />
              <circle cx={pad} cy={vp.h - pad} r="3" fill="#00D4FF" />
              <circle cx={vp.w - pad} cy={vp.h - pad} r="3" fill="#00D4FF" />
            </g>
          </svg>

          {/* Responsive Flex Column — guarantees ZERO overlap between brand, 7 pills, socials, and bottom X button on any screen height */}
          <div className="relative z-20 w-full h-full flex flex-col items-center justify-between pt-[28px] sm:pt-[36px] pb-[132px] sm:pb-[152px] px-6 gap-3 pointer-events-none">
            {/* Top-Center Floating Brand Lockup: AZUMA glides from FAR LEFT, SAMA from FAR RIGHT */}
            <button
              type="button"
              onClick={() => handleLinkClick('/')}
              className="pointer-events-auto shrink-0 flex items-center gap-0.5 cursor-pointer"
            >
              <span
                style={{ animationDelay: isClosing ? '0ms' : '1150ms' }}
                className={`font-display font-extrabold uppercase tracking-[0.24em] text-[15px] sm:text-[17px] text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)] ${
                  isClosing ? 'menu-exit-left' : 'menu-from-left'
                }`}
              >
                {artistData.brandParts.first}
              </span>
              <span
                style={{ animationDelay: isClosing ? '0ms' : '1150ms' }}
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
                        : `${1250 + idx * 140}ms`,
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
                style={{ animationDelay: isClosing ? '0ms' : '2150ms' }}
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
                  isDrawn ? 'opacity-100 delay-[2100ms]' : 'opacity-0'
                }`}
              />

              <div
                style={{ animationDelay: isClosing ? '0ms' : '2150ms' }}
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
        {/* THE CIRCULAR RING AROUND THE ICON: Unwinds from top -> bottom to become the outer screen-edge line */}
        <svg
          aria-hidden="true"
          viewBox="0 0 108 108"
          style={{ filter: 'drop-shadow(0 0 6px rgba(0, 212, 255, 0.7))' }}
          className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
        >
          {/* Left Half of Circular Ring (top -> bottom) */}
          <path
            d="M 54 1.5 A 52.5 52.5 0 0 0 54 106.5"
            fill="none"
            stroke="#00D4FF"
            strokeWidth="2"
            strokeLinecap="round"
            pathLength="100"
            className={`ring-arc-path ${
              isDrawn ? 'is-unwound' : isClosing ? 'is-rewinding' : ''
            }`}
          />
          {/* Right Half of Circular Ring (top -> bottom) */}
          <path
            d="M 54 1.5 A 52.5 52.5 0 0 1 54 106.5"
            fill="none"
            stroke="#00D4FF"
            strokeWidth="2"
            strokeLinecap="round"
            pathLength="100"
            className={`ring-arc-path ${
              isDrawn ? 'is-unwound' : isClosing ? 'is-rewinding' : ''
            }`}
          />
        </svg>

        {/* Cyan Particle Burst when Logo Dissolves */}
        {isOpen && (
          <span
            key={burstKey}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-visible"
          >
            {DISSOLVE_PARTICLES.map((p, i) => (
              <span
                key={i}
                style={{
                  '--px': p.px,
                  '--py': p.py,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  animationDelay: p.delay,
                }}
                className="dissolve-spark absolute top-1/2 left-1/2 rounded-full bg-[#00D4FF] shadow-[0_0_10px_#00D4FF]"
              />
            ))}
          </span>
        )}

        {/* Uploaded Azumasama Character Logo — dissolves smoothly on click & re-materializes as ring re-wraps */}
        <img
          src={artistData.logo}
          alt="Azumasama Logo"
          style={
            !isOpen && hasInteracted ? { animationDelay: '780ms' } : undefined
          }
          className={`ts-logo-img h-[72px] sm:h-[82px] w-auto object-contain select-none drop-shadow-[0_4px_14px_rgba(0,212,255,0.4)] ${
            isOpen
              ? 'animate-logo-dissolve pointer-events-none'
              : hasInteracted
              ? 'opacity-0 animate-logo-materialize'
              : 'transition-transform duration-[222ms] ease-[cubic-bezier(0.4,0,0.2,1)]'
          }`}
        />

        {/* Crisp Dotted/Geometric X Close Icon (fades in as logo finishes dissolving) */}
        <span
          aria-hidden="true"
          className={`absolute inset-0 flex items-center justify-center transition-all duration-700 ${
            isOpen
              ? 'scale-100 opacity-100 rotate-0 delay-500'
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
